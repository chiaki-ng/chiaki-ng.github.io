export interface Release {
  tag_name: string;
  html_url: string;
  prerelease: boolean;
  draft: boolean;
  published_at: string;
  assets: { name: string }[];
}

export interface ReleaseScheme {
  repository: string;
  stable: RegExp;
  candidate: RegExp;
  weekly?: RegExp;
}

export interface Candidate {
  version: string;
  href: string;
}

export interface Weekly {
  date: string;
  href: string;
  files: string[];
}

export interface Versions {
  stable: string;
  candidate?: Candidate;
  weekly?: Weekly;
}

export class GitHub {
  private static readonly order = new Intl.Collator('en', { numeric: true });
  private static readonly day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

  constructor(private readonly token?: string) {}

  static newest(versions: string[]): string | undefined {
    return versions.toSorted(GitHub.order.compare).at(-1);
  }

  static versions(releases: Release[], { repository, stable, candidate, weekly }: ReleaseScheme): Versions {
    const published = releases.filter(({ draft }) => !draft);
    const matching = (pattern: RegExp, prerelease: boolean) =>
      GitHub.newest(
        published.filter((release) => release.prerelease === prerelease && pattern.test(release.tag_name)).map((release) => release.tag_name),
      );
    const current = matching(stable, false);
    if (!current) {
      throw new Error(`${repository} has no stable release`);
    }
    const versions: Versions = { stable: current };
    const next = matching(candidate, true);
    if (next && GitHub.order.compare(next.split('-')[0], current) > 0) {
      const { html_url: href } = published.find(({ tag_name }) => tag_name === next)!;
      versions.candidate = { version: next, href };
    }
    const [build] = published
      .filter(({ tag_name }) => weekly?.test(tag_name))
      .toSorted((a, b) => b.published_at.localeCompare(a.published_at));
    if (build) {
      versions.weekly = {
        date: GitHub.day.format(new Date(build.published_at)),
        href: build.html_url,
        files: build.assets.map(({ name }) => name),
      };
    }
    return versions;
  }

  async releases(scheme: ReleaseScheme): Promise<Versions> {
    const response = await this.request(`https://api.github.com/repos/${scheme.repository}/releases?per_page=100`);
    return GitHub.versions((await response.json()) as Release[], scheme);
  }

  async request(url: string): Promise<Response> {
    const headers: Record<string, string> = {};
    if (new URL(url).origin === 'https://api.github.com') {
      headers.Accept = 'application/vnd.github+json';
      if (this.token) {
        headers.Authorization = `Bearer ${this.token}`;
      }
    }
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
    if (!response.ok) {
      throw new Error(`${url} answered ${response.status}`);
    }
    return response;
  }
}
