'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { User, Building2, Bell, Key, AlertTriangle } from 'lucide-react';

const SETTINGS_NAV = [
  { href: '/settings/profile',       label: 'Profile',              icon: User         },
  { href: '/settings/workspace',     label: 'Workspace Identity',   icon: Building2    },
  { href: '/settings/notifications', label: 'Notifications',        icon: Bell         },
  { href: '/settings/api-keys',      label: 'API Keys & Webhooks',  icon: Key          },
  { href: '/settings/danger-zone',   label: 'Danger Zone',          icon: AlertTriangle, danger: true },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="settings-page h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto px-6 py-6">
        <h1 className="text-[20px] font-semibold text-foreground mb-6">Settings</h1>

        <div className="flex gap-6">
          {/* Left nav */}
          <div className="w-56 flex-shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-widest
                          text-muted-foreground mb-2 px-1">
              System Settings
            </p>
            <nav className="space-y-0.5">
              {SETTINGS_NAV.map(item => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px]
                                transition-colors
                                ${active
                                  ? 'bg-indigo-50 text-indigo-600 font-medium'
                                  : item.danger
                                    ? 'text-red-500 hover:bg-red-50'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                  >
                    <item.icon size={15} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 bg-background border border-border/50 rounded-2xl p-6 min-w-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
