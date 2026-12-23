import { afterEach, expect, test, vi } from 'vitest';
import { GitHub } from '../src/GitHub';
import { releases } from '../src/releases';
import { Stores } from '../src/Stores';

const release = (tag_name: string, prerelease = tag_name.includes('-')) => ({
  tag_name,
  prerelease,
  draft: false,
  published_at: '2026-12-01T00:00:00Z',
  assets: [{ name: 'chiaki-ng.AppImage_x86_64' }],
  html_url: `https://example.test/${tag_name}`,
});

afterEach(() => vi.unstubAllGlobals());

test('a release candidate shows only while it is ahead of the stable version', () => {
  const versions = (...tags: string[]) => GitHub.versions(tags.map((tag) => release(tag)), releases.akira);
  expect(versions('v1.1.0', 'v1.1.0-rc.3', 'v1.0.9')).toEqual({ stable: 'v1.1.0' });
  expect(versions('v1.2.0-rc.9', 'v1.2.0-rc.10', 'v1.1.0', 'v1.0.10')).toEqual({
    stable: 'v1.1.0',
    candidate: { version: 'v1.2.0-rc.10', href: 'https://example.test/v1.2.0-rc.10' },
  });
});

test('only the newest weekly build is offered and never as a version', () => {
  const list = [
    release('weekly-canary-release-old'),
    { ...release('weekly-canary-release-new'), published_at: '2026-12-21T01:00:00Z' },
    { ...release('v3.0.0'), draft: true },
    release('v1.10.1'),
    release('v1.9.9'),
  ];
  expect(GitHub.versions(list, releases.chiaki)).toEqual({
    stable: 'v1.10.1',
    weekly: { date: '20261221', href: 'https://example.test/weekly-canary-release-new', files: ['chiaki-ng.AppImage_x86_64'] },
  });
  expect(GitHub.versions(list, releases.akira)).toEqual({ stable: 'v1.10.1' });
  expect(() => GitHub.versions(list.slice(0, 2), releases.chiaki)).toThrow('no stable release');
});

test('every store version is read from its own listing', async () => {
  const answers: Record<string, () => Response> = {
    'itunes.apple.com': () => Response.json({ results: [{ version: '2.0.0' }] }),
    'flathub.org': () => Response.json({ releases: [{ version: '1.9.9' }, { version: '1.10.1' }] }),
    'api.github.com': () => Response.json([{ name: '1.10.1' }, { name: '1.9.9' }, { name: 'Beta' }]),
    'raw.githubusercontent.com': () => new Response('cask "chiaki-ng" do\n  version "1.10.1"\n'),
    'switch.cdn.fortheusers.org': () => Response.json({ packages: [{ name: 'Akira', version: '1.0.9' }] }),
  };
  vi.stubGlobal('fetch', async (url: string) => answers[new URL(url).host]());
  const stores = new Stores(new GitHub());
  expect(await stores.appStore('1')).toBe('v2.0.0');
  expect(await stores.flathub('a')).toBe('v1.10.1');
  expect(await stores.winget('a')).toBe('v1.10.1');
  expect(await stores.homebrew('a')).toBe('v1.10.1');
  expect(await stores.hbAppStore('Akira')).toBe('v1.0.9');
  await expect(stores.hbAppStore('Missing')).rejects.toThrow('no version');
  answers['raw.githubusercontent.com'] = () => Response.json({ version: '1.0.9' });
  expect(await stores.hpak('a')).toBe('v1.0.9');
});

test('a refused request is an error', async () => {
  vi.stubGlobal('fetch', async () => new Response('', { status: 403 }));
  await expect(new GitHub().releases(releases.chiaki)).rejects.toThrow('403');
});
