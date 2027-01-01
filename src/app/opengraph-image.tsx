import { shortName } from '@/lib/identity';
import { drawShareImage } from '@/lib/share-image';

export { contentType, size } from '@/lib/share-image';

export default function ShareImage() {
  return drawShareImage(shortName, 'Full-Stack AI Engineer in Miami');
}
