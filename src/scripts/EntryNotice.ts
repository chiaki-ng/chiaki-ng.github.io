export class EntryNotice {
  private static readonly seenKey = 'notice-seen';
  private destination = '';

  constructor(
    private readonly dialog: HTMLDialogElement,
    links: Iterable<HTMLAnchorElement>,
  ) {
    for (const link of links) {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || this.seen) {
          return;
        }
        event.preventDefault();
        this.destination = link.hash;
        this.dialog.returnValue = '';
        this.dialog.showModal();
      });
    }
    dialog.addEventListener('close', () => {
      if (dialog.returnValue === 'continue') {
        this.remember();
        location.hash = this.destination;
      }
    });
  }

  private get seen(): boolean {
    try {
      return sessionStorage.getItem(EntryNotice.seenKey) !== null;
    } catch {
      return false;
    }
  }

  private remember(): void {
    try {
      sessionStorage.setItem(EntryNotice.seenKey, 'true');
    } catch {
      return;
    }
  }
}
