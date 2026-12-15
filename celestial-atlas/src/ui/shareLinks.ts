// Share addresses for the network buttons (as on the earlier website). Each opens that
// network's own share page or app with the link and a caption; in the Android app, links to
// apps such as WhatsApp and X open those apps. No account or personal data is sent.

export type Network = 'facebook' | 'x' | 'bluesky' | 'pinterest' | 'whatsapp' | 'email';

export interface ShareTarget {
  network: Network;
  /** Shown as "Share on {label}". */
  label: string;
  href: string;
  /** Networks that cannot take pre-filled text: the post is copied for pasting. */
  copyPost: boolean;
}

export interface SharePost {
  url: string;
  title: string;
  /** Up to about 96 characters are used. */
  summary: string;
  /** Without "#"; spaces and punctuation are removed. */
  tags: string[];
  /** A portrait (2:3) card for Pinterest. */
  portraitImage: string;
}

export function hashtags(tags: string[]): string {
  return tags.map(t => `#${t.replace(/[^\p{L}\p{N}]/gu, '')}`).filter(t => t.length > 1).join(' ');
}

/** The caption without the link, and the full post with it. */
export function caption(p: SharePost): { caption: string; post: string } {
  const summary = p.summary.length > 96 ? `${p.summary.slice(0, 93).trimEnd()}…` : p.summary;
  const text = `${p.title}\n\n${summary}\n\n${hashtags(p.tags)}`;
  return { caption: text, post: `${text}\n\n${p.url}` };
}

export function shareTargets(p: SharePost): ShareTarget[] {
  const { caption: text, post } = caption(p);
  const e = encodeURIComponent;
  return [
    { network: 'facebook', label: 'Facebook', copyPost: true, href: `https://www.facebook.com/sharer/sharer.php?u=${e(p.url)}` },
    { network: 'x', label: 'X', copyPost: false, href: `https://twitter.com/intent/tweet?url=${e(p.url)}&text=${e(text)}` },
    { network: 'bluesky', label: 'Bluesky', copyPost: false, href: `https://bsky.app/intent/compose?text=${e(post)}` },
    { network: 'pinterest', label: 'Pinterest', copyPost: false, href: `https://www.pinterest.com/pin/create/button/?url=${e(p.url)}&media=${e(p.portraitImage)}&description=${e(text)}` },
    { network: 'whatsapp', label: 'WhatsApp', copyPost: false, href: `https://wa.me/?text=${e(post)}` },
    { network: 'email', label: 'Email', copyPost: false, href: `mailto:?subject=${e(p.title)}&body=${e(post)}` },
  ];
}
