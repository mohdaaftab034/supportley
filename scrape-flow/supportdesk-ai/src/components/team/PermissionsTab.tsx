'use client';

const PERMISSIONS = [
  {
    group: 'Conversations',
    items: [
      { label: 'View conversations',    owner: true,  admin: true,  manager: true,  agent: true,  viewer: true  },
      { label: 'Reply to conversations', owner: true,  admin: true,  manager: true,  agent: true,  viewer: false },
      { label: 'Resolve conversations',  owner: true,  admin: true,  manager: true,  agent: true,  viewer: false },
      { label: 'Assign conversations',   owner: true,  admin: true,  manager: true,  agent: false, viewer: false },
      { label: 'Delete conversations',   owner: true,  admin: true,  manager: false, agent: false, viewer: false },
    ],
  },
  {
    group: 'Analytics',
    items: [
      { label: 'View analytics',        owner: true,  admin: true,  manager: true,  agent: false, viewer: true  },
      { label: 'Export reports',        owner: true,  admin: true,  manager: true,  agent: false, viewer: false },
    ],
  },
  {
    group: 'Chatbot Config',
    items: [
      { label: 'Edit appearance',       owner: true,  admin: true,  manager: true,  agent: false, viewer: false },
      { label: 'Edit behavior',         owner: true,  admin: true,  manager: true,  agent: false, viewer: false },
      { label: 'Manage knowledge base', owner: true,  admin: true,  manager: true,  agent: false, viewer: false },
    ],
  },
  {
    group: 'Team',
    items: [
      { label: 'View team members',     owner: true,  admin: true,  manager: true,  agent: true,  viewer: true  },
      { label: 'Invite members',        owner: true,  admin: true,  manager: false, agent: false, viewer: false },
      { label: 'Remove members',        owner: true,  admin: true,  manager: false, agent: false, viewer: false },
      { label: 'Change roles',          owner: true,  admin: true,  manager: false, agent: false, viewer: false },
    ],
  },
  {
    group: 'Workspace',
    items: [
      { label: 'View billing',          owner: true,  admin: true,  manager: false, agent: false, viewer: false },
      { label: 'Manage billing',        owner: true,  admin: false, manager: false, agent: false, viewer: false },
      { label: 'Delete workspace',      owner: true,  admin: false, manager: false, agent: false, viewer: false },
    ],
  },
];

export function PermissionsTab() {
  return (
    <div className="space-y-6 max-w-3xl">
      {PERMISSIONS.map(group => (
        <div key={group.group}>
          <h3 className="text-[12px] font-semibold uppercase tracking-widest
                         text-muted-foreground mb-3">
            {group.group}
          </h3>
          <div className="border border-border rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-2.5 text-[12px] font-medium text-muted-foreground w-full">
                    Permission
                  </th>
                  {['Owner','Admin','Manager','Agent','Viewer'].map(role => (
                    <th key={role} className="px-4 py-2.5 text-[12px] font-medium text-muted-foreground text-center min-w-[80px]">
                      {role}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {group.items.map((item, i) => (
                  <tr key={item.label}
                      className={`border-b border-border/50 last:border-b-0
                                  ${i % 2 === 0 ? '' : 'bg-muted/20'}`}>
                    <td className="px-4 py-2.5 text-[13px] text-foreground">
                      {item.label}
                    </td>
                    {(['owner','admin','manager','agent','viewer'] as const).map(role => (
                      <td key={role} className="px-4 py-2.5 text-center">
                        {item[role]
                          ? <span className="text-green-500 text-[15px]">&#10003;</span>
                          : <span className="text-muted-foreground/30 text-[15px]">&mdash;</span>
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
