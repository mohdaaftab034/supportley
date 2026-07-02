'use client';
import CardNav from '@/app/CardNav';

const navItems = [
  {
    label: 'Product',
    bgColor: '#0F172A',
    textColor: '#ffffff',
    links: [
      { label: 'AI Chatbot',     href: '#features',  ariaLabel: 'AI Chatbot feature'     },
      { label: 'Analytics',      href: '#analytics', ariaLabel: 'Analytics dashboard'    },
      { label: 'Team Inbox',     href: '#inbox',     ariaLabel: 'Team inbox'             },
      { label: 'Knowledge Base', href: '#knowledge', ariaLabel: 'Knowledge Base'         },
    ]
  },
  {
    label: 'Solutions',
    bgColor: '#111827',
    textColor: '#ffffff',
    links: [
      { label: 'E-commerce',  href: '#ecommerce',  ariaLabel: 'E-commerce solution' },
      { label: 'SaaS Teams',  href: '#saas',       ariaLabel: 'SaaS solution'       },
      { label: 'Healthcare',  href: '#healthcare', ariaLabel: 'Healthcare solution' },
      { label: 'Agencies',    href: '#agencies',   ariaLabel: 'Agencies solution'   },
    ]
  },
  {
    label: 'Resources',
    bgColor: '#111827',
    textColor: '#ffffff',
    links: [
      { label: 'Documentation', href: '/docs',      ariaLabel: 'Documentation' },
      { label: 'Changelog',     href: '/changelog', ariaLabel: 'Changelog'     },
      { label: 'Blog',          href: '/blog',      ariaLabel: 'Blog'          },
      { label: 'Pricing',       href: '#pricing',   ariaLabel: 'Pricing'       },
    ]
  }
];

export function Navbar() {
  return (
    <CardNav
      logo="/logo.png"
      logoAlt="SupportLey"
      items={navItems}
      baseColor="rgba(255, 255, 255, 0.9)"
      menuColor="#0f172a"
      buttonBgColor="#0f172a"
      buttonTextColor="#ffffff"
      ease="power3.out"
    />
  );
}
