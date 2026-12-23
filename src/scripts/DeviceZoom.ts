export class DeviceZoom {
  private constructor(
    private readonly button: HTMLButtonElement,
    private readonly platform: HTMLElement,
  ) {
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') {
        this.expand(true);
      }
    });
    platform.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') {
        this.expand(false);
      }
    });
    button.addEventListener('click', () => this.expand(button.ariaExpanded !== 'true'));
    button.addEventListener('blur', () => {
      if (!platform.matches(':hover')) {
        this.expand(false);
      }
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.expand(false);
      }
    });
  }

  static attach(buttons: Iterable<HTMLButtonElement>): void {
    for (const button of buttons) {
      new DeviceZoom(button, button.closest<HTMLElement>('.platform')!);
    }
  }

  private expand(expanded: boolean): void {
    if (expanded) {
      this.button.style.setProperty('--room', `${this.room}px`);
    }
    this.button.ariaExpanded = String(expanded);
  }

  private get room(): number {
    const view = this.platform.closest<HTMLElement>('.view')!;
    const content = this.platform.closest<HTMLElement>('.content')!;
    const platforms = this.platform.parentElement!;
    const note = view.querySelector<HTMLElement>('footer')!;
    const aroundPlatforms = content.offsetHeight - platforms.offsetHeight + note.offsetHeight;
    const drawer = this.platform.querySelector<HTMLElement>(':scope > .drawer');
    const aroundDevice = this.platform.offsetHeight - this.button.offsetHeight - (drawer?.offsetHeight ?? 0);
    const free = view.clientHeight - aroundPlatforms - aroundDevice;
    return Math.min(0.9 * free, free - (drawer?.firstElementChild?.scrollHeight ?? 0));
  }
}
