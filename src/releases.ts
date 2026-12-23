import type { ReleaseScheme } from './GitHub';

const numbered = /^v\d+(\.\d+)+$/;
const candidate = /^v\d+(\.\d+)+-rc/;

export const releases = {
  chiaki: { repository: 'chiaki-ng/chiaki-ng', stable: numbered, candidate, weekly: /^weekly-canary-release-/ },
  akira: { repository: 'chiaki-ng/akira', stable: numbered, candidate },
  akiraOunce: { repository: 'chiaki-ng/akira-ounce', stable: numbered, candidate },
} satisfies Record<string, ReleaseScheme>;

export const listings = {
  appStore: '6829672217',
  flathub: 'io.github.streetpea.Chiaki4deck',
  winget: 's/StreetPea/chiaki-ng',
  homebrew: 'streetpea/homebrew-streetpea/main/Casks/chiaki-ng.rb',
  hbAppStore: 'Akira',
  hpak: 'akira-ounce',
};
