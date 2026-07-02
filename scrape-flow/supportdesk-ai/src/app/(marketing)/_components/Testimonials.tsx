'use client';

const testimonials = [
  {
    quote: 'Reduced our support volume by 68% in the first month. Team finally has time for complex issues.',
    author: 'Priya Sharma', role: 'Head of CS', company: 'TechCorp', rating: 5, featured: false,
  },
  {
    quote: 'Best customer support decision of 2024. CSAT went from 78% to 94% in just six weeks.',
    author: 'Sarah Chen', role: 'CEO', company: 'GrowthSaaS', rating: 5, featured: true,
  },
  {
    quote: 'Setup literally took 4 minutes. The AI accuracy out of the box is shockingly good.',
    author: 'Vikram Nair', role: 'CTO', company: 'StartupX', rating: 5, featured: false,
  },
  {
    quote: 'Went from 8-hour response times to instant resolutions. Customers love the difference.',
    author: 'Aisha Rahman', role: 'VP Ops', company: 'ShopEasy', rating: 5, featured: false,
  },
  {
    quote: 'Uploaded our entire docs and it was answering perfectly in minutes. Genuinely magical.',
    author: 'Marco Rossi', role: 'PM', company: 'DevFlow', rating: 5, featured: false,
  },
];

export function Testimonials() {
  return (
    <section className="py-24 px-6" style={{ backgroundColor: '#F5F5F5' }}>
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-semibold text-center text-gray-900 tracking-tight mb-16" style={{ fontFamily: "'Sora', sans-serif" }}>
          Loved by support teams
        </h2>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {testimonials.map((t, i) => (
            <div 
              key={i} 
              className={`break-inside-avoid relative flex flex-col justify-between ${
                t.featured 
                  ? 'bg-white border-2 border-indigo-200 rounded-2xl p-6 shadow-md shadow-indigo-100/50' 
                  : 'bg-white border border-gray-100 rounded-2xl p-6 shadow-sm'
              }`}
            >
              <div className="flex gap-0.5 text-amber-400 text-sm mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/>
                  </svg>
                ))}
              </div>
              <p className="text-[15px] text-gray-600 leading-relaxed italic mb-6">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                  {t.author.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{t.author}</div>
                  <div className="text-xs text-gray-400">{t.role}, {t.company}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
