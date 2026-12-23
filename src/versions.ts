import { GitHub } from './GitHub';
import { listings, releases } from './releases';
import { Stores } from './Stores';

const github = new GitHub(process.env.GITHUB_TOKEN);
const stores = new Stores(github);

const optional = async <T>(name: string, version: Promise<T>): Promise<T | undefined> => {
  try {
    return await version;
  } catch (error) {
    console.warn(`The ${name} version is missing from this build: ${error}`);
    return undefined;
  }
};

const required = <T>(name: string, version: Promise<T>): Promise<T | undefined> =>
  process.env.CI ? version : optional(name, version);

const [chiaki, akira, akiraOunce, appStore, flathub, winget, homebrew, hbAppStore, hpak] = await Promise.all([
  required('chiaki-ng', github.releases(releases.chiaki)),
  required('Akira', github.releases(releases.akira)),
  required('Akira for Switch 2', github.releases(releases.akiraOunce)),
  optional('App Store', stores.appStore(listings.appStore)),
  optional('Flathub', stores.flathub(listings.flathub)),
  optional('Winget', stores.winget(listings.winget)),
  optional('Homebrew', stores.homebrew(listings.homebrew)),
  optional('HB App Store', stores.hbAppStore(listings.hbAppStore)),
  optional('hpak', stores.hpak(listings.hpak)),
]);

export const versions = { chiaki, akira, akiraOunce, appStore, flathub, winget, homebrew, hbAppStore, hpak };
