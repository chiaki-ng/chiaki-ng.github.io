export interface LicenseBlock {
  kind: 'heading' | 'paragraph' | 'verbatim';
  text: string;
}

const joined = (lines: string[]) => lines.map((line) => line.trim()).join(' ');

export function licenseBlocks(source: string): LicenseBlock[] {
  return source
    .split(/\n\s*\n/)
    .filter((block) => block.trim())
    .map((block) => {
      const lines = block.split('\n').filter((line) => line.trim());
      if (/^ {2}\d+\. /.test(lines[0]) || lines.every((line) => /^ {10,}\S/.test(line))) {
        return { kind: 'heading', text: joined(lines) };
      }
      if (lines.every((line) => line.startsWith('    '))) {
        return { kind: 'verbatim', text: lines.map((line) => line.trim()).join('\n') };
      }
      return { kind: 'paragraph', text: joined(lines) };
    });
}
