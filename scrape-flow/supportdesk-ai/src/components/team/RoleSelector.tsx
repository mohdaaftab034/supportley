'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const ROLE_COLORS: Record<string, string> = {
  owner:   'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800',
  admin:   'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800',
  manager: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-800',
  agent:   'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800',
  viewer:  'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-900 dark:text-gray-400 dark:border-gray-700',
};

const ROLES = [
  { value: 'admin',   label: 'Admin',   desc: 'Full access except delete workspace' },
  { value: 'manager', label: 'Manager', desc: 'Config + conversations + analytics'  },
  { value: 'agent',   label: 'Agent',   desc: 'Handle conversations only'           },
  { value: 'viewer',  label: 'Viewer',  desc: 'Read-only access'                    },
];

interface RoleSelectorProps {
  currentRole: string;
  onChange: (role: string) => void;
  disabled?: boolean;
}

export function RoleSelector({ currentRole, onChange, disabled }: RoleSelectorProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px]
                    font-medium border capitalize transition-all
                    ${ROLE_COLORS[currentRole] || 'bg-gray-100 text-gray-600 border-gray-200'}
                    ${!disabled ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
      >
        {currentRole}
        {!disabled && <ChevronDown size={10} />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 w-56
                          bg-background border border-border rounded-xl shadow-lg
                          overflow-hidden py-1.5">
            {ROLES.filter(r => r.value !== currentRole).map(role => (
              <button
                key={role.value}
                onClick={() => { onChange(role.value); setOpen(false); }}
                className="w-full text-left px-3 py-2 hover:bg-muted transition-colors"
              >
                <p className="text-[13px] font-medium">{role.label}</p>
                <p className="text-[11px] text-muted-foreground">{role.desc}</p>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
