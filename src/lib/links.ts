export type Link = {
  /** Display label, e.g. "GitHub" */
  label: string;
  /** Absolute URL, or a path on this site */
  href: string;
  /** Short handle shown in the terminal, e.g. "github.com/rscalderon" */
  handle: string;
};

export const links: Link[] = [
  {
    label: 'Writing',
    href: '/writing',
    handle: 'rscalderon.com/writing',
  },
  {
    label: 'About',
    href: '/about',
    handle: 'rscalderon.com/about',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/rodrigosamourcalderon/',
    handle: '/in/rodrigosamourcalderon',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/rscalderon',
    handle: 'github.com/rscalderon',
  },
];
