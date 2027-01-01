import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { formatDate, getEssay, getEssays, parseEssay } from './writing';

const raw = (fields: Record<string, string>, body = 'Hello.') =>
  `---\n${Object.entries(fields)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')}\n---\n\n${body}\n`;

const valid = { title: 'My post', date: '2026-12-22', summary: 'What it is about.' };
const words = (n: number) => Array(n).fill('word').join(' ');

describe('parseEssay', () => {
  it('reads the fields, trimmed, with the date as written', () => {
    const essay = parseEssay(
      'my-post',
      raw({ ...valid, title: '"  My post "', summary: '" What it is about.  "' }),
    );
    expect(essay).toMatchObject({ slug: 'my-post', ...valid });
    expect(essay.body.trim()).toBe('Hello.');
  });

  it('accepts a quoted date', () => {
    expect(parseEssay('my-post', raw({ ...valid, date: "'2026-12-22'" })).date).toBe('2026-12-22');
  });

  it.each(['title', 'date', 'summary'])(
    'names the file and field when %s is missing or blank',
    (field) => {
      const missing: Record<string, string> = { ...valid };
      delete missing[field];
      for (const fields of [missing, { ...valid, [field]: '' }, { ...valid, [field]: '"  "' }]) {
        const parse = () => parseEssay('my-post', raw(fields));
        expect(parse).toThrow(/my-post\.md/);
        expect(parse).toThrow(new RegExp(field));
      }
    },
  );

  // YAML rolls an impossible date over to a real one, so 2026-13-45 must be caught as written.
  it.each(['soon', '2026-13-45', '2026-02-30'])('rejects the date %s', (date) => {
    const parse = () => parseEssay('my-post', raw({ ...valid, date }));
    expect(parse).toThrow(/my-post\.md/);
    expect(parse).toThrow(/date/);
  });

  it('names the file when the YAML is invalid, every time', () => {
    const parse = () => parseEssay('my-post', raw({ ...valid, title: 'One: two' }));
    expect(parse).toThrow(/my-post\.md/);
    expect(parse).toThrow(/my-post\.md[^]*mapping/);
  });

  it('rounds reading time up at 250 words a minute, without fenced code', () => {
    const minutes = (body: string) => parseEssay('my-post', raw(valid, body)).minutes;
    expect(minutes('')).toBe(1);
    expect(minutes(words(250))).toBe(1);
    expect(minutes(words(251))).toBe(2);
    expect(minutes(`${words(250)}\n\n1. Step\n\n   \`\`\`yaml\n   ${words(300)}\n   \`\`\``)).toBe(
      2,
    );
    expect(minutes(`${words(200)}\n\n\`\`\`\n${words(300)}\n\`\`\``)).toBe(1);
  });
});

describe('filenames', () => {
  // The filename is the URL, and these would build but not be found there.
  it.each(['My New Post', 'my_post', 'my-post-', 'my--post', 'café', 'v1.2'])(
    'rejects %s.md',
    (slug) => {
      expect(() => parseEssay(slug, raw(valid))).toThrow(`${slug}.md`);
    },
  );

  it.each(['my-post', 'post2', '2026-review'])('accepts %s.md', (slug) => {
    expect(parseEssay(slug, raw(valid)).slug).toBe(slug);
  });
});

describe('getEssays', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'writing-'));
  });
  afterEach(() => rmSync(dir, { recursive: true }));

  it('ignores other files and sorts newest first', () => {
    writeFileSync(path.join(dir, '.DS_Store'), 'x');
    writeFileSync(path.join(dir, 'notes.txt'), 'x');
    writeFileSync(path.join(dir, 'a-old.md'), raw({ ...valid, date: '2025-01-01' }));
    writeFileSync(path.join(dir, 'b-new.md'), raw({ ...valid, date: '2026-06-01' }));
    writeFileSync(path.join(dir, 'c-mid.md'), raw({ ...valid, date: '2025-12-31' }));
    expect(getEssays(dir).map((e) => e.slug)).toEqual(['b-new', 'c-mid', 'a-old']);
  });

  it.each(['post.markdown', 'post.mdx', 'post.MD'])(
    'fails on %s instead of leaving the essay out',
    (name) => {
      writeFileSync(path.join(dir, name), raw(valid));
      expect(() => getEssays(dir)).toThrow(name);
    },
  );
});

describe('formatDate', () => {
  const tz = process.env.TZ;
  afterEach(() => {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });

  it('shows the written day in a timezone behind UTC', () => {
    process.env.TZ = 'America/Los_Angeles';
    expect(new Date('2026-12-22').getDate()).toBe(21); // the timezone is in effect
    expect(formatDate('2026-12-22')).toBe('Dec 22, 2026');
  });
});

describe('the GitHub Actions essay', () => {
  it('loads with its title and reading time', () => {
    const essay = getEssay('cut-your-github-actions-bill');
    expect(essay?.title).toBe('How to cut your GitHub Actions compute costs by 80%');
    expect(essay?.minutes).toBe(5);
  });

  it('is undefined for an unknown slug', () => {
    expect(getEssay('nope')).toBeUndefined();
  });
});

it('no essay has curly quotes inside code', () => {
  for (const { slug, body } of getEssays()) {
    const code = body.match(/```[\s\S]*?```|`[^`\n]+`/g) ?? [];
    expect(code.join('\n'), slug).not.toMatch(/[‘’“”]/);
  }
  // The pattern above does find code in the real files.
  expect(readFileSync('content/writing/cut-your-github-actions-bill.md', 'utf8')).toMatch(
    /```yaml/,
  );
});
