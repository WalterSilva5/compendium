import {
  AfterViewChecked,
  Directive,
  ElementRef,
  Input,
} from '@angular/core';

type MermaidApi = {
  initialize: (config: Record<string, unknown>) => void;
  render: (id: string, text: string) => Promise<{ svg: string }>;
};

let mermaidPromise: Promise<MermaidApi> | null = null;

function loadMermaid(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((module) => {
      const api = (module as unknown as { default: MermaidApi }).default;
      api.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: document.documentElement.classList.contains('app-dark') ? 'dark' : 'default',
        fontFamily: 'Inter, system-ui, sans-serif',
      });
      return api;
    });
  }
  return mermaidPromise;
}

/**
 * Renderiza blocos ```mermaid dentro de um container com [innerHTML].
 * `appMermaid` recebe o texto que gerou o HTML (aula/nota/resposta) para
 * re-renderizar quando o conteúdo muda.
 */
@Directive({ selector: '[appMermaid]', standalone: true })
export class MermaidDirective implements AfterViewChecked {
  @Input() appMermaid: string | null = '';

  private last = '';
  private counter = 0;

  constructor(private readonly host: ElementRef<HTMLElement>) {}

  ngAfterViewChecked() {
    const value = this.appMermaid || '';
    if (value === this.last) return;
    this.last = value;
    queueMicrotask(() => void this.render());
  }

  private async render() {
    const blocks = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>(
        'pre code.language-mermaid, code.language-mermaid',
      ),
    );
    if (!blocks.length) return;
    const mermaid = await loadMermaid();

    for (const block of blocks) {
      const code = (block.textContent || '').trim();
      if (!code) continue;
      const target = block.closest('pre') ?? block;
      if (target.closest('.mermaid-rendered')) continue;
      try {
        const { svg } = await mermaid.render(`mmd-${Date.now()}-${this.counter++}`, code);
        const wrapper = document.createElement('div');
        wrapper.className = 'mermaid-rendered';
        wrapper.innerHTML = svg;
        target.replaceWith(wrapper);
      } catch {
        // mantém o bloco de código original quando o diagrama é inválido
      }
    }
  }
}
