import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-react';
import {
  BRANDS,
  SEQUENCE_SHOWCASES,
  getBrandBySlug,
  type SequenceShowcaseItem,
} from '../data/brands';
import { SequenceStage } from '../components/SequenceStage';
import { PackagingVisual } from '../components/PackagingVisual';
import { trackBrandView, trackQuoteRequestClick } from '../utils/analytics';

interface BrandDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

export function BrandDetailPage({
  slug,
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: BrandDetailPageProps) {
  const brand = getBrandBySlug(slug);
  const brandSequences = SEQUENCE_SHOWCASES.filter((s) => s.brandSlug === slug);

  const [activeSeqId, setActiveSeqId] = useState<SequenceShowcaseItem['id']>(
    brandSequences[0]?.id || SEQUENCE_SHOWCASES[0].id,
  );

  useEffect(() => {
    if (brandSequences.length > 0) {
      setActiveSeqId(brandSequences[0].id);
    }
    if (brand) {
      trackBrandView(brand.slug, brand.name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!brand) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-normal text-[#14213D]">Brand Not Found</h1>
        <p className="text-slate-600">
          We couldn&apos;t find that brand in our current lineup.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/brands')}
          className="px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold cursor-pointer"
        >
          Back to Our Brands
        </button>
      </div>
    );
  }

  const isShortlisted = shortlistedBrands.includes(brand.name);

  return (
    <div className="bg-white">
      {/* Brand-Tinted Hero */}
      <section
        className="py-14 sm:py-20 border-b border-slate-200/40"
        style={{ background: brand.world.gradient, color: brand.accentInk }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => onNavigate('/brands')}
            className="inline-flex items-center gap-2 font-sans text-xs font-medium opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.65} />
            <span>Back to All Brands</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD84A]">
                {brand.categoryLabel} · {brand.world.worldName}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.015em] leading-[1.08]">
                {brand.name}
              </h1>
              <p className="font-sans text-lg font-medium opacity-95">{brand.tagline}</p>
              <p className="font-sans text-sm sm:text-base opacity-85 leading-[1.7]">
                {brand.summary}
              </p>

              <p className="font-sans text-xs text-white/75 pt-1">
                Highlights: {brand.world.ingredients.join(' · ')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('brand_detail_hero', [brand.name]);
                    if (!isShortlisted) onToggleShortlist(brand.name);
                    onNavigate(`/enquire?brand=${encodeURIComponent(brand.name)}`);
                  }}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#E5254B] hover:bg-[#c81e3f] text-white font-sans text-sm font-semibold transition-colors cursor-pointer sm:whitespace-nowrap text-center"
                >
                  <span>Interested in {brand.name}? Let&apos;s talk.</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.65} />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleShortlist(brand.name)}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white/15 hover:bg-white/25 border border-current/20 font-sans text-sm font-semibold transition-colors cursor-pointer sm:whitespace-nowrap"
                >
                  {isShortlisted ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={1.65} />
                      <span>Added to Enquiry</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" strokeWidth={1.65} />
                      <span>Add to Enquiry</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {brandSequences.length > 0 ? (
                <SequenceStage
                  sequences={brandSequences}
                  activeId={activeSeqId}
                  onSelectSequence={setActiveSeqId}
                />
              ) : (
                <PackagingVisual
                  brand={brand}
                  src={brand.heroKeyframeSrc}
                  atmosphericSrc={brand.world.atmosphericSrc}
                  alt={`${brand.name} showcase`}
                  aspectClass="aspect-video"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Verified Variants & Supply Channels */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.015em] text-[#14213D]">
                Products in This Range
              </h2>
              <p className="font-sans text-sm text-slate-600">
                Select any item below to see pack details, origin notes and wholesale order info.
              </p>
            </div>

            <div className="space-y-4">
              {brand.variants.map((variant, idx) => (
                <div
                  key={variant.id}
                  className="border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-5 bg-white transition-colors"
                >
                  {variant.keyframeSrc ? (
                    <a
                      href={`/brands/${brand.slug}/${variant.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/brands/${brand.slug}/${variant.slug}`);
                      }}
                      className="w-full sm:w-40 aspect-video rounded-xl overflow-hidden bg-slate-950 shrink-0 block"
                    >
                      <img
                        src={variant.keyframeSrc}
                        alt={variant.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      />
                    </a>
                  ) : (
                    <a
                      href={`/brands/${brand.slug}/${variant.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/brands/${brand.slug}/${variant.slug}`);
                      }}
                      className="w-full sm:w-40 aspect-video rounded-xl flex items-center justify-center font-mono text-xs font-semibold shrink-0 border border-slate-200 overflow-hidden relative"
                      style={{
                        backgroundColor: brand.accentBg,
                        color: brand.accentInk,
                      }}
                    >
                      {variant.atmosphericSrc && (
                        <>
                          <img
                            src={variant.atmosphericSrc}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover opacity-50"
                          />
                          <div className="absolute inset-0 bg-black/45" aria-hidden="true" />
                        </>
                      )}
                      <span className="relative z-10">
                        SKU {String(idx + 1).padStart(2, '0')}
                      </span>
                    </a>
                  )}

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <h3 className="font-display text-xl font-normal tracking-[-0.01em] text-[#14213D]">
                      <a
                        href={`/brands/${brand.slug}/${variant.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/brands/${brand.slug}/${variant.slug}`);
                        }}
                        className="hover:text-[#E5254B] transition-colors"
                      >
                        {variant.name}
                      </a>
                    </h3>
                    <p className="font-sans text-sm text-slate-600 leading-[1.65]">
                      {variant.description}
                    </p>
                    <p className="font-sans text-xs text-slate-500">{variant.note}</p>

                    <div className="flex flex-wrap items-center gap-4 pt-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/brands/${brand.slug}/${variant.slug}`)}
                        className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#14213D] hover:text-[#E5254B] cursor-pointer"
                      >
                        <span>See Product Details</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.65} />
                      </button>

                      {variant.sequenceKey && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSeqId(variant.sequenceKey!);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-xs font-semibold text-[#E5254B] hover:underline cursor-pointer"
                        >
                          Preview Pack Above
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="font-display text-2xl font-normal tracking-[-0.01em] text-[#14213D]">
                  Supply &amp; Availability
                </h3>
                <p className="font-sans text-sm text-slate-600 mt-1">
                  Dispatched across India from our Hyderabad warehouse.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-200">
                <p className="font-sans text-xs font-semibold text-slate-500">
                  Who Usually Stocks This
                </p>
                <ul className="space-y-2 text-sm text-[#14213D] font-medium">
                  {brand.channels.map((ch) => (
                    <li key={ch} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#E5254B] shrink-0" strokeWidth={1.65} />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {brand.isPendingDetails && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 space-y-1">
                  <p className="font-semibold">Vida Product Details: [ADD]</p>
                  <p>
                    Full item names, pack dimensions and official visuals for Vida are awaiting
                    confirmation from Ratan Impex Pvt. Ltd.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  trackQuoteRequestClick('brand_detail_sidebar', [brand.name]);
                  if (!isShortlisted) onToggleShortlist(brand.name);
                  onNavigate(`/enquire?brand=${encodeURIComponent(brand.name)}`);
                }}
                className="w-full py-3 px-4 rounded-lg bg-[#14213D] hover:bg-[#1e3056] text-white font-sans text-sm font-semibold transition-colors cursor-pointer"
              >
                Ask About Pricing &amp; Case Sizes
              </button>
            </div>

            <div className="border border-slate-200 rounded-2xl p-6 space-y-3">
              <p className="font-sans text-xs font-semibold text-slate-500">
                Other Brands We Supply
              </p>
              <div className="flex flex-wrap gap-2">
                {BRANDS.filter((b) => b.slug !== brand.slug).map((other) => (
                  <button
                    key={other.slug}
                    type="button"
                    onClick={() => onNavigate(`/brands/${other.slug}`)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#14213D] text-xs font-semibold text-[#14213D] transition-colors cursor-pointer"
                  >
                    {other.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
