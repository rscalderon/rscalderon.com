import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

// Server only: this reads the disk, so client code (links.ts, the terminal) must not import it.

export type Essay = {
  /** The filename without `.md`; also the last part of the URL */
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
  /** Markdown */
  body: string;
  /** Reading time */
  minutes: number;
};

const ESSAYS_DIR = path.join(process.cwd(), 'content/writing');
const WORDS_PER_MINUTE = 250;

export function parseEssay(slug: string, raw: string): Essay {
  const fail = (problem: string, cause?: unknown) => new Error(`${slug}.md: ${problem}`, { cause });

  // The filename is the URL. Anything else would need encoding, and Next answers 404 for it.
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw fail(
      'the filename may only have lowercase letters, numbers and single hyphens, like my-new-post.md',
    );
  }

  let file: matter.GrayMatterFile<string>;
  try {
    // Passing options turns off gray-matter's cache, which hides an error the second time.
    file = matter(raw, {});
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw fail(`the settings at the top are not valid YAML (${reason})`, error);
  }

  const text = (field: 'title' | 'summary') => {
    const value = file.data[field];
    if (typeof value !== 'string' || !value.trim())
      throw fail(`"${field}" is missing or is not text`);
    return value.trim();
  };

  const date = readDate(file.matter);
  if (!date) throw fail('"date" must be a real date written as YYYY-MM-DD');

  return {
    slug,
    title: text('title'),
    date,
    summary: text('summary'),
    body: file.content,
    minutes: readingMinutes(file.content),
  };
}

/** Reads the date as written: YAML would turn 2026-13-45 into a valid day in 2027. */
function readDate(yaml: string): string | undefined {
  const date = /^date:[ \t]*(["']?)(\d{4}-\d{2}-\d{2})\1[ \t]*\r?$/m.exec(yaml)?.[2];
  if (!date) return undefined;
  const parsed = new Date(date);
  // 2026-02-30 parses as March 2, so compare the result with what was written.
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date)
    ? date
    : undefined;
}

function readingMinutes(markdown: string): number {
  const prose = markdown.replace(/^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$/gm, '');
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/**
 * Every essay, newest first.
 *
 * Only runs at build time, so Turbopack need not trace `dir` into the deployed functions.
 */
export function getEssays(dir = ESSAYS_DIR): Essay[] {
  const names = readdirSync(/* turbopackIgnore: true */ dir).filter((name) =>
    /\.(md|markdown|mdx)$/i.test(name),
  );
  const misnamed = names.find((name) => !name.endsWith('.md'));
  if (misnamed) throw new Error(`${misnamed}: essay filenames must end in .md`);

  return names
    .map((name) =>
      parseEssay(
        name.slice(0, -'.md'.length),
        readFileSync(path.join(/* turbopackIgnore: true */ dir, name), 'utf8'),
      ),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getEssay(slug: string): Essay | undefined {
  return getEssays().find((essay) => essay.slug === slug);
}

/** '2026-12-22' → 'Dec 22, 2026', the same day in every timezone. */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
