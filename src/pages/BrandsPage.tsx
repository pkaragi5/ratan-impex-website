import { useState } from 'react';
import { ArrowRight, Check, Plus, Search } from 'lucide-react';
import { BRANDS, type BrandCategory } from '../data/brands';
import { PackagingVisual } from '../components/PackagingVisual';

interface BrandsPageProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

export function BrandsPage({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: BrandsPageProps) {
  const [filter, setFilter] = useState<'all' | BrandCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = BRANDS.filter((brand) => {
    const matchesCategory = filter === 'all' || brand.category === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      brand.name.toLowerCase().includes(q) ||
      brand.tagline.toLowerCase().includes(q) ||
      brand.variants.some((v) => v.name.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="bg-[#14213D] text-white py-14 sm:py-18 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7FE0C4]">
            Our Brands · 7 International Lines
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.015em] leading-[1.1] max-w-3xl">
            Confectionery, biscuits and drinks for every shelf.
          </h1>
          <p className="font-sans text-base sm:text-lg text-white/85 max-w-2xl leading-[1.68]">
            Browse the seven international brands we supply across India, and shortlist any brands
            you&apos;d like to stock.
          </p>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="py-10 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter portfolio"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg self-start"
          >
            {(
              [
                { id: 'all', label: 'All Brands (7)' },
                { id: 'confectionery', label: 'Confectionery & Biscuits (4)' },
                { id: 'beverages', label: 'Beverages (2)' },
                { id: 'pending', label: 'Coming Soon (1)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#14213D] text-white'
                    : 'text-slate-600 hover:text-[#14213D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.65}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by brand or product..."
                aria-label="Search brands or products"
                className="w-full pl-10 pr-4 py-2 font-sans text-sm bg-white border border-slate-200 rounded-lg text-[#14213D] placeholder:text-slate-400 focus:outline-none focus:border-[#14213D]"
              />
            </div>

            {shortlistedBrands.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('/enquire')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E5254B] hover:bg-[#c81e3f] text-white font-sans text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Enquire Now ({shortlistedBrands.length} Selected)</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.65} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="text-center py-16 border border-slate-200 rounded-2xl bg-slate-50 space-y-3">
              <p className="font-display text-2xl font-normal text-[#14213D]">
                Nothing matched your search
              </p>
              <p className="text-sm text-slate-600">
                Reset your search or category filter to view all seven brands.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
                className="px-4 py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold cursor-pointer"
              >
                Show All Brands
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((brand) => {
                const isShortlisted = shortlistedBrands.includes(brand.name);
                return (
                  <article
                    key={brand.slug}
                    className="group flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 hover:shadow-md transition-all"
                  >
                    <div className="space-y-4">
                      <a
                        href={`/brands/${brand.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/brands/${brand.slug}`);
                        }}
                        className="block"
                      >
                        <PackagingVisual
                          brand={brand}
                          src={brand.heroKeyframeSrc}
                          atmosphericSrc={brand.world.atmosphericSrc}
                          alt={`${brand.name} packaging`}
                        />
                      </a>

                      <div className="space-y-2">
                        <p className="text-xs text-slate-500">
                          {brand.categoryLabel} · {brand.channels.join(' / ')}
                        </p>
                        <h2 className="font-display text-2xl font-normal tracking-[-0.01em] text-[#14213D]">
                          <a
                            href={`/brands/${brand.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(`/brands/${brand.slug}`);
                            }}
                            className="hover:text-[#E5254B] transition-colors"
                          >
                            {brand.name}
                          </a>
                        </h2>
                        <p className="font-sans text-sm text-slate-600 leading-[1.65]">
                          {brand.summary}
                        </p>
                      </div>

                      <ul className="pt-2 space-y-1.5 border-t border-slate-100 text-xs text-slate-700">
                        {brand.variants.map((v) => (
                          <li key={v.id} className="flex items-start justify-between gap-2">
                            <span className="font-medium text-[#14213D]">{v.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/brands/${brand.slug}`)}
                        className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-[#14213D] hover:text-[#E5254B] transition-colors cursor-pointer"
                      >
                        <span>See Products</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.65} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleShortlist(brand.name)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-sans text-xs font-semibold transition-colors cursor-pointer ${
                          isShortlisted
                            ? 'bg-[#7FE0C4]/30 text-[#14213D] border border-[#7FE0C4]'
                            : 'bg-slate-100 text-[#14213D] hover:bg-slate-200'
                        }`}
                      >
                        {isShortlisted ? (
                          <>
                            <Check className="w-3.5 h-3.5" strokeWidth={1.65} />
                            <span>Shortlisted</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.65} />
                            <span>Add to Enquiry</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
