export class LogoGlide {
  private docked = false;

  constructor(
    private readonly logo: HTMLElement,
    private readonly slot: HTMLElement,
    private readonly dock: HTMLElement,
  ) {
    dock.append(logo);
    const observer = new ResizeObserver(() => this.settle());
    for (const element of [slot, dock, slot.parentElement!]) {
      observer.observe(element);
    }
    window.addEventListener('resize', () => this.settle());
    slot.closest('.view')!.addEventListener('scroll', () => this.settle());
    this.settle();
  }

  move(docked: boolean, animated: boolean): void {
    this.docked = docked;
    this.logo.classList.toggle('gliding', animated);
    this.place();
  }

  private settle(): void {
    this.logo.classList.remove('gliding');
    this.place();
  }

  private place(): void {
    const { offsetWidth: width } = this.slot;
    const target = (this.docked ? this.dock : this.slot).getBoundingClientRect();
    this.logo.style.width = `${width}px`;
    this.logo.style.transform = `translate(${target.left}px, ${target.top}px) scale(${target.width / width})`;
  }
}
