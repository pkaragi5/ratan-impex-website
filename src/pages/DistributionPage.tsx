import { ArrowRight } from 'lucide-react';
import {
  BUYER_CHANNELS,
  COMPANY_INFO,
  MANDATORY_PLACEHOLDERS,
} from '../data/brands';
import { TradeNetworkScene } from '../components/TradeNetworkScene';

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#14213D] text-white py-14 sm:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7FE0C4]">
            Distribution · {COMPANY_INFO.city}, {COMPANY_INFO.state}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.015em] leading-[1.1] max-w-3xl">
            Getting Good Products to the Right Places.
          </h1>
          <p className="font-sans text-base sm:text-lg text-white/85 max-w-2xl leading-[1.68]">
            Behind every product on a store shelf is a reliable supply network making it happen.
            From Hyderabad since {COMPANY_INFO.foundedYear}, {COMPANY_INFO.legalName} works with
            retailers, distributors and businesses across India.
          </p>
        </div>
      </section>

      {/* 3D Logistics Stage */}
      <section className="py-14 sm:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.015em] text-[#14213D]">
              See How Our Distribution Connects
            </h2>
            <p className="font-sans text-sm sm:text-base text-slate-600 leading-[1.65]">
              Turn the globe to view our import routes and dispatch from Hyderabad, or switch to
              the crate view to inspect packed carton layers.
            </p>
          </div>
          <TradeNetworkScene />
        </div>
      </section>

      {/* Buyer Channels */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5254B]">
                Who We Serve
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.015em] text-[#14213D]">
                Partners we work with across India.
              </h2>
              <p className="font-sans text-sm sm:text-base text-slate-600 leading-[1.68]">
                Whether you&apos;re looking to stock a particular brand or explore a distribution
                partnership, we&apos;d be happy to hear from you.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/enquire')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#E5254B] hover:bg-[#c81e3f] text-white font-sans text-sm font-semibold transition-colors cursor-pointer self-start"
            >
              <span>Let&apos;s Work Together</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.65} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {BUYER_CHANNELS.map((channel) => (
              <article
                key={channel.id}
                className="border border-slate-200 rounded-2xl overflow-hidden bg-white flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <img
                    src={channel.image}
                    alt={channel.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="font-mono text-xs font-medium text-[#E5254B] tabular-nums">
                      Channel {channel.number}
                    </span>
                    <h3 className="font-display text-2xl font-normal tracking-[-0.01em] text-[#14213D]">
                      {channel.title}
                    </h3>
                    <p className="font-sans text-sm sm:text-base text-slate-600 leading-[1.68]">
                      {channel.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Metrics vs Pending Compliance Placeholders */}
      <section className="py-14 bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.01em] text-[#14213D]">
              Details Pending Confirmation
            </h2>
            <p className="font-sans text-sm text-slate-600">
              We only publish confirmed figures. Any details still awaiting official confirmation
              are marked [ADD].
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MANDATORY_PLACEHOLDERS.slice(0, 4).map((item) => (
              <div
                key={item.label}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-1"
              >
                <p className="font-sans text-xs text-slate-500">{item.scope}</p>
                <p className="font-display text-lg font-normal text-[#14213D]">{item.label}</p>
                <p className="font-mono text-sm font-medium text-[#E5254B] pt-1">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
