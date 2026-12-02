import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  COMPANY_INFO,
  EDITORIAL_IMAGES,
  MANDATORY_PLACEHOLDERS,
} from '../data/brands';
import { trackEmailClick, trackPhoneClick } from '../utils/analytics';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#14213D] text-white py-14 sm:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD84A]">
            {COMPANY_INFO.city}, {COMPANY_INFO.state} · Since {COMPANY_INFO.foundedYear}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.015em] leading-[1.1] max-w-3xl">
            Who We Are at {COMPANY_INFO.legalName}
          </h1>
          <p className="font-sans text-base sm:text-lg text-white/85 max-w-2xl leading-[1.68]">
            An independent importer and distributor bringing international confectionery, biscuits
            and beverages to retail and wholesale businesses across India.
          </p>
        </div>
      </section>

      {/* Corporate Overview Split */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl sm:text-[34px] font-normal tracking-[-0.015em] text-[#14213D] leading-[1.15]">
              Built on steady partnerships since 2015.
            </h2>
            <p className="font-sans text-base text-slate-600 leading-[1.7]">
              When {COMPANY_INFO.legalName} began in {COMPANY_INFO.city} in{' '}
              {COMPANY_INFO.foundedYear}, the goal was straightforward: source international food
              and beverage brands that belong on Indian shelves, and supply them reliably to local
              partners.
            </p>
            <p className="font-sans text-base text-slate-600 leading-[1.7]">
              Today we carry seven brands—Julie&apos;s, Roshen, Chiko, Coco Royal, Milami, Captain
              Dolphin and Vida. Retailers, supermarkets, regional distributors, HORECA buyers and
              institutions work directly with our Goshamahal office for orders and trade support.
            </p>

            {/* Verified Office & Contact Details */}
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-xl font-normal tracking-[-0.01em] text-[#14213D]">
                Hyderabad Office &amp; Trade Desk
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#E5254B] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-slate-700">
                    <p>{COMPANY_INFO.addressLines[0]}</p>
                    <p>{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#E5254B] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-slate-700">
                    <p className="font-medium text-[#14213D]">Business Hours</p>
                    <p>{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#E5254B] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#14213D]">Phone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('about_page')}
                      className="text-slate-700 hover:text-[#E5254B] tabular-nums"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#E5254B] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#14213D]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('about_page')}
                      className="text-slate-700 hover:text-[#E5254B] break-all"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/enquire')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E5254B] hover:bg-[#c81e3f] text-white font-sans text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Have a question? Let&apos;s talk.</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.65} />
            </button>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <img
                src={EDITORIAL_IMAGES.coldChainFleet}
                alt="Ratan Impex delivery dispatch vehicles"
                referrerPolicy="no-referrer"
                className="w-full aspect-video object-cover"
              />
            </div>

            {/* Mandatory Placeholders Governance Ledger */}
            <div className="border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="font-display text-xl font-normal tracking-[-0.01em] text-[#14213D]">
                  Details Pending Confirmation
                </h3>
                <p className="font-sans text-xs text-slate-600 mt-1">
                  Company and product records awaiting official confirmation are marked clearly as
                  [ADD].
                </p>
              </div>
              <div className="divide-y divide-slate-100 text-sm">
                {MANDATORY_PLACEHOLDERS.map((item) => (
                  <div
                    key={item.label}
                    className="py-2.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-medium text-[#14213D]">{item.label}</span>
                      <span className="block text-xs text-slate-500">{item.scope}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#E5254B]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
