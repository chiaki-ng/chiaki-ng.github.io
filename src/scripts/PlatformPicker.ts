export class PlatformPicker {
  private readonly tiles: HTMLAnchorElement[];
  private readonly platforms = [...document.querySelectorAll<HTMLElement>('.platform')];
  private readonly highlight: HTMLElement;
  private selected: HTMLAnchorElement;

  constructor(
    picker: HTMLElement,
    initial: string | undefined,
    onPick: () => void,
  ) {
    this.tiles = [...picker.querySelectorAll('a')];
    this.highlight = picker.querySelector('.highlight')!;
    this.selected = this.tile(initial) ?? this.tiles[0];
    for (const tile of this.tiles) {
      tile.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) {
          return;
        }
        event.preventDefault();
        history.replaceState(null, '', tile.hash);
        onPick();
      });
    }
    new ResizeObserver(() => this.place(false)).observe(picker);
    this.select(undefined, false);
  }

  select(platform: string | undefined, animated: boolean): void {
    this.selected = this.tile(platform) ?? this.selected;
    for (const tile of this.tiles) {
      tile.ariaCurrent = tile === this.selected ? 'true' : null;
    }
    for (const element of this.platforms) {
      const active = `#${element.id}` === this.selected.hash;
      element.classList.toggle('active', active);
      element.inert = !active;
    }
    this.place(animated);
  }

  private tile(platform: string | undefined): HTMLAnchorElement | undefined {
    return this.tiles.find((tile) => tile.hash === `#${platform}`);
  }

  private place(animated: boolean): void {
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = this.selected;
    this.highlight.classList.toggle('gliding', animated);
    this.highlight.style.width = `${offsetWidth}px`;
    this.highlight.style.height = `${offsetHeight}px`;
    this.highlight.style.transform = `translate(${offsetLeft}px, ${offsetTop}px)`;
  }
}
