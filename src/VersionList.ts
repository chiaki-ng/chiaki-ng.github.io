import type { GitHub, Versions } from './GitHub';
import { listings, releases } from './releases';
import type { Stores } from './Stores';

export interface Published {
  chiaki?: Versions;
  akira?: Versions;
  akiraOunce?: Versions;
  appStore?: string;
  flathub?: string;
  winget?: string;
  homebrew?: string;
  hbAppStore?: string;
  hpak?: string;
}

export class VersionList {
  constructor(
    private readonly github: GitHub,
    private readonly stores: Stores,
  ) {}

  async update(previous: Published): Promise<{ published: Published; failures: string[] }> {
    const failures: string[] = [];
    const latest = async <K extends keyof Published>(key: K, lookup: Promise<Published[K]>): Promise<Published[K]> => {
      try {
        return await lookup;
      } catch (error) {
        failures.push(`${key}: ${error}`);
        return previous[key];
      }
    };
    const [chiaki, akira, akiraOunce, appStore, flathub, winget, homebrew, hbAppStore, hpak] = await Promise.all([
      latest('chiaki', this.github.releases(releases.chiaki)),
      latest('akira', this.github.releases(releases.akira)),
      latest('akiraOunce', this.github.releases(releases.akiraOunce)),
      latest('appStore', this.stores.appStore(listings.appStore)),
      latest('flathub', this.stores.flathub(listings.flathub)),
      latest('winget', this.stores.winget(listings.winget)),
      latest('homebrew', this.stores.homebrew(listings.homebrew)),
      latest('hbAppStore', this.stores.hbAppStore(listings.hbAppStore)),
      latest('hpak', this.stores.hpak(listings.hpak)),
    ]);
    return { published: { chiaki, akira, akiraOunce, appStore, flathub, winget, homebrew, hbAppStore, hpak }, failures };
  }
}
