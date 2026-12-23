import { afterEach, expect, test, vi } from 'vitest';
import { ContributorList } from '../src/ContributorList';
import type { Account } from '../src/ContributorList';
import { GitHub } from '../src/GitHub';

const account = (login: string, contributions: number, type = 'User'): Account => ({
  login,
  type,
  contributions,
  avatar_url: `https://example.test/${login}.png`,
  html_url: `https://example.test/${login}`,
});

afterEach(() => vi.unstubAllGlobals());

test('each person appears once with every project, busiest first and without bots', () => {
  const merged = ContributorList.merge([
    { project: 'One', accounts: [account('ada', 5), account('helper[bot]', 90, 'Bot')] },
    { project: 'Two', accounts: [account('grace', 40), account('ada', 7)] },
    { project: 'Three', accounts: [account('ada', 7)] },
  ]);
  expect(merged.map(({ login, projects }) => [login, projects])).toEqual([
    ['grace', ['Two']],
    ['ada', ['One', 'Two', 'Three']],
  ]);
});

test('the team is listed by role and nobody appears twice', () => {
  const people = ContributorList.merge([
    { project: 'One', accounts: [account('ada', 9), account('grace', 8), account('alan', 7), account('edsger', 6)] },
  ]);
  const { lead, core, everyone } = ContributorList.group(people, { lead: ['grace'], core: ['edsger', 'missing', 'ada'] });
  const logins = (group: typeof people) => group.map(({ login }) => login);
  expect(logins(lead)).toEqual(['grace']);
  expect(logins(core)).toEqual(['edsger', 'ada']);
  expect(logins(everyone)).toEqual(['alan']);
});

test('core contributors come from the GitHub links in the docs contributor list', () => {
  const page = [
    '## Maintainer',
    '* [Someone](https://github.com/not-this-one)',
    '',
    '## Contributors',
    '',
    '* [Ada](https://github.com/ada){target="_blank" rel="noopener"}',
    '* [Grace](https://github.com/Grace?tab=repositories){target="_blank" rel="noopener"}',
    '* Someone without a link',
    '',
    '## Afterwards',
    '* [Other](https://github.com/nor-this-one)',
  ];
  expect(ContributorList.coreLogins(page.join('\n'))).toEqual(['ada', 'Grace']);
  expect(ContributorList.coreLogins(page.slice(0, 7).join('\n'))).toEqual(['ada', 'Grace']);
  expect(ContributorList.coreLogins('no list here')).toEqual([]);
});

test('every page of every project is loaded once, with the token sent only to the GitHub API', async () => {
  const calls: { url: string; token?: string }[] = [];
  vi.stubGlobal('fetch', async (url: string, { headers }: { headers: Record<string, string> }) => {
    calls.push({ url, token: headers.Authorization });
    if (url === 'https://docs.test/') {
      return new Response('## Contributors\n* [Grace](https://github.com/grace)\n');
    }
    return url.includes('page=2')
      ? Response.json([account('grace', 2)])
      : Response.json([account('ada', 9)], { headers: { link: '<https://api.github.com/more?page=2>; rel="next"' } });
  });
  const list = new ContributorList([{ name: 'One', repository: 'a/one' }], { lead: ['ada'], core: [] }, 'https://docs.test/', new GitHub('secret'));
  const groups = await list.load();
  await list.load();
  expect(groups.lead.map(({ login }) => login)).toEqual(['ada']);
  expect(groups.core.map(({ login }) => login)).toEqual(['grace']);
  expect(calls).toHaveLength(3);
  expect(calls.filter(({ token }) => token).every(({ url }) => url.startsWith('https://api.github.com/'))).toBe(true);
  expect(calls.filter(({ token }) => token)).toHaveLength(2);
});

test('one failed project fails the whole list instead of leaving people out', async () => {
  vi.stubGlobal('fetch', async (url: string) =>
    url.includes('a/two') ? new Response('', { status: 403 }) : Response.json([account('ada', 9)]),
  );
  const projects = ['one', 'two'].map((name) => ({ name, repository: `a/${name}` }));
  await expect(new ContributorList(projects, { lead: [], core: [] }, 'https://docs.test/', new GitHub()).load()).rejects.toThrow('403');
});
