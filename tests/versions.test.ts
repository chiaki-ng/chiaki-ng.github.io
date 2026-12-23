import { expect, test, vi } from 'vitest';
import { GitHub } from '../src/GitHub';
import { Stores } from '../src/Stores';
import { VersionList } from '../src/VersionList';

test('new versions are saved and a failed lookup keeps the old one', async () => {
  const github = new GitHub();
  const stores = new Stores(github);
  vi.spyOn(github, 'releases').mockImplementation(async ({ repository }) => {
    if (repository === 'chiaki-ng/akira') {
      throw new Error('timed out');
    }
    return { stable: 'v2.0.0' };
  });
  for (const store of ['appStore', 'flathub', 'homebrew', 'hbAppStore', 'hpak'] as const) {
    vi.spyOn(stores, store).mockResolvedValue('v2.0.0');
  }
  vi.spyOn(stores, 'winget').mockRejectedValue(new Error('refused'));

  const { published, failures } = await new VersionList(github, stores).update({
    chiaki: { stable: 'v1.0.0' },
    akira: { stable: 'v1.1.0' },
    winget: 'v1.0.0',
  });

  expect(published.chiaki).toEqual({ stable: 'v2.0.0' });
  expect(published.akira).toEqual({ stable: 'v1.1.0' });
  expect(published.winget).toBe('v1.0.0');
  expect(published.flathub).toBe('v2.0.0');
  expect(failures).toEqual(['akira: Error: timed out', 'winget: Error: refused']);
});
