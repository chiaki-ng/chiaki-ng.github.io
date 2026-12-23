export class CommandCopier {
  private resetTimer: number | undefined;

  private constructor(
    private readonly button: HTMLButtonElement,
    private readonly command: string,
  ) {
    button.addEventListener('click', () => void this.copy());
  }

  static attach(code: HTMLElement): HTMLElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Copy';
    button.ariaLive = 'polite';
    const row = document.createElement('div');
    row.className = 'command';
    code.replaceWith(row);
    row.append(code, button);
    new CommandCopier(button, code.textContent ?? '');
    return row;
  }

  private async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.command);
      this.show('Copied');
    } catch {
      this.show('Couldn’t copy');
    }
  }

  private show(message: string): void {
    this.button.textContent = message;
    clearTimeout(this.resetTimer);
    this.resetTimer = window.setTimeout(() => {
      this.button.textContent = 'Copy';
    }, 2000);
  }
}
