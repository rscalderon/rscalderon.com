import { shareImage } from '@/lib/shareImage';
import { FULL_NAME, JOB_TITLE } from '@/lib/site';

export { contentType, size } from '@/lib/shareImage';

// Used by every page that doesn't have its own.
export const dynamic = 'force-static';
export const alt = `${FULL_NAME}, ${JOB_TITLE}`;

export default function ShareImage() {
  return shareImage(FULL_NAME, `${JOB_TITLE}, Miami`);
}
