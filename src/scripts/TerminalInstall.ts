import { CommandCopier } from './CommandCopier';

export class TerminalInstall {
  private constructor(
    private readonly button: HTMLButtonElement,
    private readonly drawer: HTMLElement,
  ) {
    button.addEventListener('click', () => this.toggle());
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.show(false);
      }
    });
  }

  static attach(buttons: Iterable<HTMLButtonElement>): void {
    for (const button of buttons) {
      const section = button.closest<HTMLElement>('.path, .platform')!;
      const actions = button.closest<HTMLElement>('.actions')!;
      const command = CommandCopier.attach(section.querySelector<HTMLElement>('code')!);
      const clip = document.createElement('div');
      clip.append(command);
      const drawer = document.createElement('div');
      drawer.className = 'drawer';
      drawer.id = `${section.closest('.platform')!.id}-command`;
      drawer.append(clip);
      actions.after(drawer);
      button.setAttribute('aria-controls', drawer.id);
      button.closest<HTMLElement>('[hidden]')!.hidden = false;
      new TerminalInstall(button, drawer);
    }
  }

  private toggle(): void {
    this.show(this.button.ariaExpanded !== 'true');
  }

  private show(open: boolean): void {
    this.button.ariaExpanded = String(open);
    this.drawer.classList.toggle('open', open);
  }
}
