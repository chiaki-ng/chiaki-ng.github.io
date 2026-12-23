import logoUrl from '../artwork/logo.webp?url';
import symbolsUrl from '../artwork/symbols.webp?url';
import { AmbientBackground } from './AmbientBackground';
import { AnimatedLogo } from './AnimatedLogo';
import { DeviceSuggestion } from './DeviceSuggestion';
import { DeviceZoom } from './DeviceZoom';
import { EntryNotice } from './EntryNotice';
import { LogoGlide } from './LogoGlide';
import { PlatformPicker } from './PlatformPicker';
import { TerminalInstall } from './TerminalInstall';
import { Views } from './Views';

function element<T extends Element>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) {
    throw new Error(`Missing ${selector}`);
  }
  return found;
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const button = element<HTMLButtonElement>('.logo');
const glide = new LogoGlide(button, element('.logo-slot'), element('.dock'));
let logo: AnimatedLogo | undefined;
let ambient: AmbientBackground | undefined;
let atHome = true;

const picker = new PlatformPicker(element('.picker'), new DeviceSuggestion(navigator).platform, () => views.show());
const views = new Views(({ view, target, entering, animated }) => {
  const moving = animated && !reducedMotion.matches;
  picker.select(target, moving && !entering);
  if (!entering) {
    return;
  }
  atHome = view === 'home';
  button.ariaLabel = atHome ? 'chiaki-ng logo, restart animation' : 'chiaki-ng home';
  glide.move(!atHome, moving);
  ambient?.setQuiet(!atHome, moving);
});

button.addEventListener('click', () => {
  if (atHome) {
    logo?.replay();
  } else {
    location.hash = 'home';
  }
});

async function startMotion(): Promise<void> {
  const [logoImage, symbolsImage] = await Promise.all([loadImage(logoUrl), loadImage(symbolsUrl)]);
  const animatedLogo = new AnimatedLogo(element('.logo canvas'), logoImage);
  const background = new AmbientBackground(element('#ambient'), symbolsImage);
  background.setQuiet(!atHome, false);
  logo = animatedLogo;
  ambient = background;

  const updateRunning = () => {
    if (reducedMotion.matches) {
      animatedLogo.rest();
      background.rest();
      return;
    }
    animatedLogo.setRunning(!document.hidden);
    background.setRunning(!document.hidden);
  };

  reducedMotion.addEventListener('change', updateRunning);
  document.addEventListener('visibilitychange', updateRunning);
  button.classList.add('ready');
  updateRunning();
}

new EntryNotice(element('.notice'), document.querySelectorAll<HTMLAnchorElement>('#home .actions a'));
TerminalInstall.attach(document.querySelectorAll<HTMLButtonElement>('.terminal'));
DeviceZoom.attach(document.querySelectorAll('.zoom'));
views.show();
void startMotion();
