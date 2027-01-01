import type { Metadata } from 'next';
import { shortName } from '@/lib/identity';
import { pageMetadata } from '@/lib/metadata';
import GameClient from './GameClient';

export const metadata: Metadata = pageMetadata(
  `Explore — ${shortName}`,
  'A tiny planet you can explore.',
  '/game',
);

// Prototype route. The 3D scene is client-only and lazy-loaded inside GameClient,
// so the heavy three.js bundle never ships with the homepage.
export default function GamePage() {
  return <GameClient />;
}
