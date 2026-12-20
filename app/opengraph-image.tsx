import homePages from '@/content/page-covers.json';
import { renderSocialCover } from '@/lib/social-cover-image';

export const alt = 'Priyam Sameer — I like figuring things out.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function SocialPreview() {
  return renderSocialCover({ ...homePages.home, context: 'Priyam Sameer', style: 'page' });
}
