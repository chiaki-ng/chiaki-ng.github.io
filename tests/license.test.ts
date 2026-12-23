import { expect, test } from 'vitest';
import source from '../LICENSE?raw';
import { licenseBlocks } from '../src/licenseBlocks';

const words = (text: string) => text.split(/\s+/).filter(Boolean);

test('the licence page keeps every word of the licence in order', () => {
  const shown = licenseBlocks(source).map(({ text }) => text);
  expect(words(shown.join(' '))).toEqual(words(source));
});

test('numbered sections become headings', () => {
  const headings = licenseBlocks(source).filter(({ kind }) => kind === 'heading');
  expect(headings.map(({ text }) => text)).toContain('13. Remote Network Interaction; Use with the GNU General Public License.');
  expect(headings.filter(({ text }) => /^\d+\. /.test(text))).toHaveLength(18);
});
