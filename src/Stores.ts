import { GitHub } from './GitHub';

export class Stores {
  constructor(private readonly github: GitHub) {}

  async appStore(id: string): Promise<string> {
    const { results } = await this.json<{ results: { version: string }[] }>(`https://itunes.apple.com/lookup?id=${id}`);
    return Stores.label(results[0]?.version);
  }

  async flathub(id: string): Promise<string> {
    const { releases } = await this.json<{ releases: { version: string }[] }>(`https://flathub.org/api/v2/appstream/${id}`);
    return Stores.label(GitHub.newest(releases.map(({ version }) => version)));
  }

  async winget(path: string): Promise<string> {
    const entries = await this.json<{ name: string }[]>(
      `https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/${path}`,
    );
    return Stores.label(GitHub.newest(entries.map(({ name }) => name).filter((name) => /^\d+(\.\d+)+$/.test(name))));
  }

  async homebrew(cask: string): Promise<string> {
    const response = await this.github.request(`https://raw.githubusercontent.com/${cask}`);
    return Stores.label(/^\s*version "([^"]+)"/m.exec(await response.text())?.[1]);
  }

  async hbAppStore(name: string): Promise<string> {
    const { packages } = await this.json<{ packages: { name: string; version: string }[] }>(
      'https://switch.cdn.fortheusers.org/repo.json',
    );
    return Stores.label(packages.find((entry) => entry.name === name)?.version);
  }

  async hpak(name: string): Promise<string> {
    const { version } = await this.json<{ version: string }>(
      `https://raw.githubusercontent.com/ouncebrew/hpak-repo/HEAD/community/${name}.json`,
    );
    return Stores.label(version);
  }

  private static label(version?: string): string {
    if (!version || !/^v?\d/.test(version)) {
      throw new Error('the store listed no version');
    }
    return `v${version.replace(/^v/, '')}`;
  }

  private async json<T>(url: string): Promise<T> {
    const response = await this.github.request(url);
    return (await response.json()) as T;
  }
}
