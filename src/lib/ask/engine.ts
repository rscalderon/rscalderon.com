import { knowledge, MATCH_THRESHOLD, type Entry } from './knowledge';
import { commandIntents, type CommandIntent } from './intents';
import { matchEntry, type IndexItem } from './match';
import type { Line } from '../commands/types';

const MODEL = 'Xenova/all-MiniLM-L6-v2';

export type AskResult =
  | { kind: 'answer'; line: Line }
  | { kind: 'command'; command: string }
  | { kind: 'nomatch' };

/** Normalize a curated answer (plain string, or pre-built segments) into a terminal line. */
const toLine = (answer: string | Line): Line =>
  typeof answer === 'string' ? [{ text: answer }] : answer;

/** Turns text into a normalized embedding vector. */
export type Embedder = (text: string) => Promise<Float32Array>;

export interface AskEngine {
  /** Load the model and embed the knowledge base. `onProgress` reports 0–100 during model download. */
  init(onProgress?: (pct: number) => void): Promise<void>;
  /** Embed the question and return the closest curated answer, or a no-match. */
  answer(question: string): Promise<AskResult>;
  /** Release resources (e.g. terminate the worker). Optional — the in-process engine has nothing to free. */
  dispose?(): void;
}

export type CreateOpts = {
  entries?: Entry[];
  /** Natural-language → command routes folded into the same index. */
  intents?: CommandIntent[];
  threshold?: number;
  /** Override for tests; defaults to the real Transformers.js embedder (lazy-loaded). */
  loadEmbedder?: (onProgress?: (pct: number) => void) => Promise<Embedder>;
};

/** Shape of the objects Transformers.js passes to `progress_callback`. */
export type RawProgress = {
  status?: string;
  progress?: number;
  loaded?: number;
  total?: number;
  file?: string;
};

/**
 * Map a Transformers.js progress event to a display percentage (0–100), or null to ignore it.
 *
 * The library emits BOTH a per-file `progress` (0–100 for that single file) and an aggregate
 * `progress_total` (0–100 across all files, with totals known up front). Honoring the per-file
 * events is what made the bar lurch 0→100→0 as each file finished and the next began — so we
 * track only the aggregate, which climbs smoothly and monotonically.
 */
export function readDownloadProgress(e: RawProgress): number | null {
  if (e.status !== 'progress_total' || typeof e.progress !== 'number') return null;
  return Math.max(0, Math.min(100, Math.round(e.progress)));
}

/** Real embedder: dynamically imports Transformers.js so it stays out of the landing bundle. */
async function defaultLoadEmbedder(onProgress?: (pct: number) => void): Promise<Embedder> {
  const { pipeline, env } = await import('@huggingface/transformers');
  // Skip the local-file probe (which 404s in the browser) and go straight to the HF CDN.
  env.allowLocalModels = false;
  const extractor = await pipeline('feature-extraction', MODEL, {
    progress_callback: (p) => {
      const pct = readDownloadProgress(p);
      if (onProgress && pct !== null) onProgress(pct);
    },
  });
  return async (text: string) => {
    const out = await extractor(text, { pooling: 'mean', normalize: true });
    if (!(out.data instanceof Float32Array)) throw new Error('expected a float32 embedding');
    return out.data;
  };
}

export function createAskEngine(opts: CreateOpts = {}): AskEngine {
  const entries = opts.entries ?? knowledge;
  const intents = opts.intents ?? commandIntents;
  const threshold = opts.threshold ?? MATCH_THRESHOLD;
  const loadEmbedder = opts.loadEmbedder ?? defaultLoadEmbedder;

  // One id → result map across both pools. Command ids are namespaced (`cmd:…`)
  // so they can never collide with a knowledge entry id.
  const results = new Map<string, AskResult>();
  for (const e of entries) results.set(e.id, { kind: 'answer', line: toLine(e.answer) });
  for (const i of intents) results.set(`cmd:${i.command}`, { kind: 'command', command: i.command });

  const index: IndexItem[] = [];
  let embed: Embedder | null = null;

  return {
    async init(onProgress) {
      embed = await loadEmbedder(onProgress);
      for (const entry of entries) {
        for (const q of entry.questions) {
          index.push({ entryId: entry.id, vec: await embed(q) });
        }
      }
      for (const intent of intents) {
        for (const phrase of intent.phrases) {
          index.push({ entryId: `cmd:${intent.command}`, vec: await embed(phrase) });
        }
      }
    },
    async answer(question) {
      const text = question.trim();
      if (!text || !embed) return { kind: 'nomatch' };
      const id = matchEntry(await embed(text), index, threshold);
      return (id && results.get(id)) || { kind: 'nomatch' };
    },
  };
}
