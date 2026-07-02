'use client';
import { useState } from 'react';

const categories = ['All', 'CRM', 'Helpdesk', 'E-commerce', 'Communication', 'Automation'];

const integrations = [
  { name: 'Slack',       category: 'Communication', color: '#E01E5A' },
  { name: 'HubSpot',     category: 'CRM',           color: '#FF7A59' },
  { name: 'Salesforce',  category: 'CRM',           color: '#00A1E0' },
  { name: 'Notion',      category: 'Automation',    color: '#000000' },
  { name: 'Zapier',      category: 'Automation',    color: '#FF4A00' },
  { name: 'Shopify',     category: 'E-commerce',    color: '#96BF48' },
  { name: 'Intercom',    category: 'Helpdesk',      color: '#1F8EED' },
  { name: 'Gmail',       category: 'Communication', color: '#EA4335' },
  { name: 'Stripe',      category: 'Automation',    color: '#635BFF' },
  { name: 'Zendesk',     category: 'Helpdesk',      color: '#03363D' },
  { name: 'Pipedrive',   category: 'CRM',           color: '#26292C' },
  { name: 'Airtable',    category: 'Automation',    color: '#18BFFF' },
  { name: 'Discord',     category: 'Communication', color: '#5865F2' },
  { name: 'WhatsApp',    category: 'Communication', color: '#25D366' },
  { name: 'Jira',        category: 'Helpdesk',      color: '#0052CC' },
  { name: 'Linear',      category: 'Helpdesk',      color: '#5E6AD2' },
  { name: 'GitHub',      category: 'Automation',    color: '#181717' },
  { name: 'Twilio',      category: 'Communication', color: '#F22F46' },
];

export function Integrations() {
  const [filter, setFilter] = useState('All');
  const filtered = filter === 'All' ? integrations : integrations.filter(i => i.category === filter);

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-4 tracking-tight" style={{ fontFamily: "'Sora', sans-serif" }}>
          Connects with your entire stack.
        </h2>
        <p className="text-lg text-gray-500 mb-12">
          100+ integrations, zero friction.
        </p>

        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === c
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-200'
                  : 'bg-transparent text-gray-500 border border-transparent hover:text-gray-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map(integration => (
            <div
              key={integration.name}
              className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col items-center gap-3 hover:border-gray-300 hover:shadow-sm hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center text-[14px] font-bold"
                style={{ 
                  backgroundColor: `${integration.color}26`, // 15% opacity
                  color: integration.color 
                }}
              >
                {integration.name.charAt(0)}
              </div>
              <div className="text-center">
                <div className="text-[13px] font-medium text-gray-800">{integration.name}</div>
                <div className="text-[11px] text-gray-400">{integration.category}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
