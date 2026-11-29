import { AiProviderRegistry } from '../ai-provider/ai-provider.registry';
import { ContentLoader } from '../catalog/content.loader';
import { TutorService } from './tutor.service';

function build() {
  const provider = {
    chat: jest.fn(async () => ({
      content: '```mermaid\nflowchart TD\n  A --> B\n```',
      model: 'fake-model',
      tokensIn: 10,
      tokensOut: 5,
    })),
  };
  const registry = {
    resolve: jest.fn(async () => ({
      providerId: 'fake',
      model: 'fake-model',
      provider,
    })),
  } as unknown as AiProviderRegistry;
  const lesson = {
    id: 'py-intro',
    title: 'Introdução ao Python',
    summary: 'Primeiro programa',
    objectives: ['Executar um arquivo'],
    takeaways: ['print mostra valores'],
    body: 'Conteúdo da aula de Python.',
  };
  const loader = {
    getLesson: jest.fn((id: string) => (id === 'py-intro' ? lesson : null)),
  } as unknown as ContentLoader;
  return { provider, registry, loader, service: new TutorService(registry, loader) };
}

describe('Tutor IA', () => {
  it('envia o contexto da aula e devolve a resposta', async () => {
    const { provider, registry, service } = build();
    provider.chat.mockResolvedValueOnce({
      content: 'Resposta do tutor',
      model: 'fake-model',
      tokensIn: 10,
      tokensOut: 5,
    });

    const result = await service.chat('tenant-1', {
      question: 'Explique o print',
      lessonId: 'py-intro',
    });

    expect(result.answer).toBe('Resposta do tutor');
    expect(result.providerId).toBe('fake');
    expect(registry.resolve).toHaveBeenCalledWith('tenant-1', undefined, undefined);
    const calls = provider.chat.mock.calls as unknown as Array<Array<Array<{ content: string }>>>;
    const messages = calls[0]?.[0] ?? [];
    expect(messages[0].content).toContain('Introdução ao Python');
    expect(messages[0].content).toContain('Conteúdo da aula de Python');
    expect(messages.at(-1)?.content).toBe('Explique o print');
  });

  it('extrai o bloco Mermaid do diagrama', async () => {
    const { service } = build();
    const result = await service.diagram('tenant-1', {
      topic: 'Fluxo do Python',
      lessonId: 'py-intro',
    });
    expect(result.code).toContain('flowchart TD');
    expect(result.code).not.toContain('```');
  });

  it('rejeita aula inexistente', async () => {
    const { service } = build();
    await expect(
      service.chat('tenant-1', { question: 'Oi', lessonId: 'nao-existe' }),
    ).rejects.toThrow('Aula não encontrada');
  });
});
