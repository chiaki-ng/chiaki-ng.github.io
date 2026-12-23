export interface Navigation {
  view: string;
  target: string | undefined;
  entering: boolean;
  animated: boolean;
}

export class Views {
  private readonly views = [...document.querySelectorAll<HTMLElement>('.view')];
  private readonly title = document.title;
  private current: HTMLElement | undefined;

  constructor(private readonly onNavigate: (navigation: Navigation) => void) {
    window.addEventListener('hashchange', () => this.show());
  }

  show(): void {
    const target = document.getElementById(location.hash.slice(1));
    const next = target?.closest<HTMLElement>('.view') ?? this.views[0];
    const previous = this.current;
    const entering = next !== previous;
    if (entering) {
      this.enter(next, previous);
    }
    this.onNavigate({ view: next.id, target: target?.id, entering, animated: previous !== undefined });
  }

  private enter(next: HTMLElement, previous: HTMLElement | undefined): void {
    this.current = next;
    for (const view of this.views) {
      view.classList.toggle('active', view === next);
      view.classList.toggle('leaving', view === previous);
      view.inert = view !== next;
    }
    const heading = next.querySelector<HTMLElement>('h1, h2');
    document.title = next === this.views[0] ? this.title : `${heading?.textContent} · chiaki-ng`;
    if (previous) {
      heading?.focus({ preventScroll: true });
    }
  }
}
