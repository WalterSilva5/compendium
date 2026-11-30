import { PrismaService } from '../../prisma/prisma.service';
import { CatalogService } from './catalog.service';
import { ContentLoader } from './content.loader';

function prismaMock(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    lessonProgress: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn().mockResolvedValue(null),
      upsert: jest.fn().mockResolvedValue({ attempts: 1, correct: true, completedAt: new Date() }),
    },
    learningGoal: {
      findMany: jest.fn().mockResolvedValue([]),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      update: jest.fn(),
      deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    ...overrides,
  } as unknown as PrismaService;
}

describe('acervo e catálogo', () => {
  let loader: ContentLoader;

  beforeAll(() => {
    loader = new ContentLoader();
    loader.load();
  });

  it('carrega a taxonomia e todas as aulas do índice', () => {
    expect(loader.allCategories().length).toBeGreaterThanOrEqual(4);
    expect(loader.allCourses().length).toBeGreaterThanOrEqual(15);
    expect(loader.allLessons().length).toBeGreaterThanOrEqual(67);
    expect(loader.getLesson('py-intro')?.title).toContain('Python');
    expect(loader.getCourse('investimentos', 'fundamentos')?.lessons.length).toBeGreaterThan(0);
  });

  it('home traz totais, continuar e categorias com progresso', async () => {
    const service = new CatalogService(prismaMock(), loader);
    const home = await service.home('tenant-1');
    expect(home.totals.total).toBe(loader.allLessons().length);
    expect(home.totals.completed).toBe(0);
    expect(home.continue?.lessonId).toBeTruthy();
    expect(home.categories[0].courses.length).toBeGreaterThan(0);
  });

  it('corrige quiz pelo gabarito e registra tentativa', async () => {
    const prisma = prismaMock();
    const service = new CatalogService(prisma, loader);

    const right = await service.answer('tenant-1', 'py-intro', 'python3 ola.py');
    expect(right.graded).toBe(true);
    expect(right.correct).toBe(true);

    const wrong = await service.answer('tenant-1', 'py-intro', 'run ola.py');
    expect(wrong.graded).toBe(true);
    expect(wrong.correct).toBe(false);
    expect(prisma.lessonProgress.upsert).toHaveBeenCalledTimes(2);
  });

  it('métricas agregam categorias, série de 30 dias e objetivos', async () => {
    const service = new CatalogService(prismaMock(), loader);
    const metrics = await service.metrics('tenant-1');
    expect(metrics.totals.total).toBe(loader.allLessons().length);
    expect(metrics.byCategory.length).toBe(loader.allCategories().length);
    expect(metrics.byCourse.length).toBe(loader.allCourses().length);
    expect(metrics.recent).toHaveLength(30);
    expect(metrics.goals).toEqual([]);
  });

  it('árvore lista categoria → curso → aula com progresso', async () => {
    const service = new CatalogService(prismaMock(), loader);
    const tree = await service.tree('tenant-1');
    expect(tree.categories.length).toBe(loader.allCategories().length);
    expect(tree.categories[0].courses[0].lessons.length).toBeGreaterThan(0);
    expect(tree.categories[0].courses[0].lessons[0]).toEqual(
      expect.objectContaining({ id: expect.any(String), title: expect.any(String), completed: false }),
    );
  });

  it('calcula o progresso de um objetivo de conclusão de curso', async () => {
    const completedAt = new Date();
    const prisma = prismaMock({
      lessonProgress: {
        findMany: jest.fn().mockResolvedValue([
          { lessonId: 'py-intro', attempts: 1, correct: true, completedAt },
        ]),
        findUnique: jest.fn(),
        upsert: jest.fn(),
      },
      learningGoal: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'g1',
            title: 'Concluir Python',
            kind: 'course',
            target: 100,
            courseId: 'programacao/python',
            deadline: null,
            createdAt: new Date(),
          },
        ]),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        deleteMany: jest.fn(),
      },
    });
    const service = new CatalogService(prisma, loader);
    const goals = await service.goals('tenant-1');
    expect(goals).toHaveLength(1);
    // Python tem 6 aulas-semente; 1 concluída = 17% (arredondado).
    expect(goals[0].current).toBe(17);
    expect(goals[0].percent).toBe(17);
    expect(goals[0].done).toBe(false);
  });
});
