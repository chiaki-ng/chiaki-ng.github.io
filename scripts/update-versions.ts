import { readFile, writeFile } from 'node:fs/promises';
import { GitHub } from '../src/GitHub';
import { Stores } from '../src/Stores';
import { VersionList } from '../src/VersionList';

const file = new URL('../src/versions.json', import.meta.url);
const github = new GitHub(process.env.GITHUB_TOKEN);
const { published, failures } = await new VersionList(github, new Stores(github)).update(
  JSON.parse(await readFile(file, 'utf8')),
);
for (const failure of failures) {
  console.warn(`Kept the saved version for ${failure}`);
}
await writeFile(file, `${JSON.stringify(published, null, 2)}\n`);
