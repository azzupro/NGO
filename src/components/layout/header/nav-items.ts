type NavItem =
  | {
      type: 'link';
      href: string;
      label: string;
    }
  | {
      type: 'dropdown';
      label: string;
      items: { href: string; label: string }[];
    };

export const navItems: NavItem[] = [
  {
    type: 'link',
    href: '/',
    label: 'Home',
  },
  {
    type: 'link',
    label: 'Causes',
    href: '/ngo',
  },
  {
    type: 'link',
    label: 'Donate Here',
    href: '/pricing',
  },
  {
    type: 'link',
    label: 'Contact US',
    href: '/contact',
  },
  {
    type: 'link',
    label: 'Privacy Policy',
    href: '/privacy',
  },
];
