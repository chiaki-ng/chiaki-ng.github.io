export interface Project {
  name: string;
  repository: string;
}

export interface Team {
  lead: string[];
  core: string[];
}

export interface Groups {
  lead: Contributor[];
  core: Contributor[];
  everyone: Contributor[];
}

export interface Account {
  login: string;
  type: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

export interface Contributor {
  login: string;
  avatar: string;
  profile: string;
  projects: string[];
  mostCommits: number;
}

export class ContributorList {
  private pending?: Promise<Groups>;

  constructor(
    private readonly projects: Project[],
    private readonly team: Team,
    private readonly corePage: string,
    private readonly token?: string,
  ) {}

  static merge(sources: { project: string; accounts: Account[] }[]): Contributor[] {
    const people = new Map<string, Contributor>();
    for (const { project, accounts } of sources) {
      for (const { login, type, avatar_url, html_url, contributions } of accounts) {
        if (type !== 'User') {
          continue;
        }
        const known = people.get(login);
        if (known) {
          known.projects.push(project);
          known.mostCommits = Math.max(known.mostCommits, contributions);
        } else {
          people.set(login, {
            login,
            avatar: avatar_url,
            profile: html_url,
            projects: [project],
            mostCommits: contributions,
          });
        }
      }
    }
    return [...people.values()].sort((a, b) => b.mostCommits - a.mostCommits);
  }

  static group(contributors: Contributor[], team: Team): Groups {
    const remaining = new Map(contributors.map((contributor) => [contributor.login.toLowerCase(), contributor]));
    const take = (logins: string[]) =>
      logins.flatMap((login) => {
        const contributor = remaining.get(login.toLowerCase());
        remaining.delete(login.toLowerCase());
        return contributor ?? [];
      });
    const lead = take(team.lead);
    const core = take(team.core);
    return { lead, core, everyone: [...remaining.values()] };
  }

  static coreLogins(page: string): string[] {
    const [, list = ''] = /^## Contributors\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(page) ?? [];
    return [...list.matchAll(/^\s*[*-] \[[^\]]*\]\(https:\/\/github\.com\/([\w-]+)/gm)].map(([, login]) => login);
  }

  async load(): Promise<Groups> {
    this.pending ??= this.fetchGroups();
    try {
      return await this.pending;
    } catch (error) {
      this.pending = undefined;
      throw error;
    }
  }

  private async fetchGroups(): Promise<Groups> {
    const [page, sources] = await Promise.all([
      this.request(this.corePage).then((response) => response.text()),
      Promise.all(
        this.projects.map(async ({ name, repository }) => ({ project: name, accounts: await this.fetchAccounts(repository) })),
      ),
    ]);
    return ContributorList.group(ContributorList.merge(sources), {
      lead: this.team.lead,
      core: [...this.team.core, ...ContributorList.coreLogins(page)],
    });
  }

  private async fetchAccounts(repository: string): Promise<Account[]> {
    const accounts: Account[] = [];
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    let next: string | undefined = `https://api.github.com/repos/${repository}/contributors?per_page=100`;
    while (next) {
      const response = await this.request(next, headers);
      accounts.push(...((await response.json()) as Account[]));
      next = /<([^>]+)>; rel="next"/.exec(response.headers.get('link') ?? '')?.[1];
    }
    return accounts;
  }

  private async request(url: string, headers: Record<string, string> = {}): Promise<Response> {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
    if (!response.ok) {
      throw new Error(`${url} answered ${response.status}`);
    }
    return response;
  }
}
