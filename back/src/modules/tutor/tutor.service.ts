import { Injectable, NotFoundException } from '@nestjs/common';
import { AiProviderRegistry } from '../ai-provider/ai-provider.registry';
import { ChatMessage } from '../ai-provider/openai-compatible.provider';
import { ContentLoader } from '../catalog/content.loader';
import { TutorChatDto } from './dto/tutor-chat.dto';
import { TutorDiagramDto } from './dto/tutor-diagram.dto';

const BASE_PROMPT = `Você é o Tutor do Compendium, uma plataforma de aprendizado offline.
- Responda em português do Brasil, com didática e exemplos curtos.
- Use Markdown (títulos, listas, tabelas e blocos de código).
- Quando um diagrama ajudar a explicar relações, use um bloco \`\`\`mermaid (flowchart TD, graph LR ou mindmap).
- Seja fiel ao conteúdo da aula; se algo não estiver no material, diga que é complemento.
- Não invente fatos, não dê recomendação de investimento e não prometa resultados.`;

@Injectable()
export class TutorService {
  constructor(
    private readonly registry: AiProviderRegistry,
    private readonly loader: ContentLoader,
  ) {}

  async chat(tenantId: string, dto: TutorChatDto) {
    const context = this.buildContext(dto.lessonId, dto.context);
    const messages: ChatMessage[] = [
      { role: 'system', content: `${BASE_PROMPT}\n\n${context}` },
      ...(dto.history || []).slice(-8).map((item) => ({
        role: item.role,
        content: item.content.slice(0, 4000),
      })),
      { role: 'user', content: dto.question },
    ];

    const resolved = await this.registry.resolve(tenantId, dto.providerId, dto.model);
    const result = await resolved.provider.chat(messages, {
      temperature: 0.4,
      maxTokens: 1400,
    });

    return {
      answer: result.content,
      providerId: resolved.providerId,
      model: result.model,
      tokensIn: result.tokensIn,
      tokensOut: result.tokensOut,
    };
  }

  async diagram(tenantId: string, dto: TutorDiagramDto) {
    const context = this.buildContext(dto.lessonId, dto.context);
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `${BASE_PROMPT}
- Para diagramas, responda SOMENTE com um bloco \`\`\`mermaid ...\`\`\`, sem texto fora do bloco.
- Use flowchart TD, graph LR ou mindmap; rótulos curtos em português.`,
      },
      {
        role: 'user',
        content: `Gere um diagrama para estudar: ${dto.topic}\n\n${context}`,
      },
    ];

    const resolved = await this.registry.resolve(tenantId, dto.providerId, dto.model);
    const result = await resolved.provider.chat(messages, {
      temperature: 0.2,
      maxTokens: 1200,
    });
    const match = /```mermaid\s*([\s\S]*?)```/i.exec(result.content || '');
    const code = (match?.[1] || result.content || '').trim();

    return {
      code,
      providerId: resolved.providerId,
      model: result.model,
      tokensIn: result.tokensIn,
      tokensOut: result.tokensOut,
    };
  }

  private buildContext(lessonId?: string, extra?: string): string {
    const parts: string[] = [];
    if (lessonId) {
      const lesson = this.loader.getLesson(lessonId);
      if (!lesson) throw new NotFoundException('Aula não encontrada.');
      parts.push(`Aula: ${lesson.title}\nResumo: ${lesson.summary}`);
      if (lesson.objectives.length) {
        parts.push(`Objetivos da aula:\n- ${lesson.objectives.join('\n- ')}`);
      }
      if (lesson.takeaways.length) {
        parts.push(`Pontos-chave:\n- ${lesson.takeaways.join('\n- ')}`);
      }
      parts.push(`Conteúdo da aula:\n${lesson.body.slice(0, 6000)}`);
    }
    if (extra?.trim()) {
      parts.push(`Contexto adicional do aluno:\n${extra.trim().slice(0, 4000)}`);
    }
    return parts.length ? `Contexto:\n\n${parts.join('\n\n')}` : 'Sem contexto de aula específico.';
  }
}
