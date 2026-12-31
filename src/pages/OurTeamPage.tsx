import {
  ArrowRight,
  Briefcase,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/brands';
import { TeamPortraitExhibition } from '../components/TeamPortraitExhibition';
import { DivisionStackShowcase } from '../components/DivisionStackShowcase';
import {
  trackEmailClick,
  trackPhoneClick,
  trackWhatsAppClick,
} from '../utils/analytics';

interface OurTeamPageProps {
  onNavigate: (path: string) => void;
}

const TEAM_DIVISIONS = [
  {
    index: '01',
    title: 'Leadership & Brand Strategy',
    subtitle: 'Long-Term International Stewardship',
    description:
      'Guides Ratan Impex’s growth strategy since 2009, selecting recognised global confectionery, biscuit, and beverage brands suited to Indian retail and consumer preferences.',
    focus: 'Portfolio curation, principal brand relationships & market expansion',
    icon: Briefcase,
  },
  {
    index: '02',
    title: 'Sales & Trade Partnerships',
    subtitle: 'Retail, Wholesale & HORECA Accounts',
    description:
      'Works closely with supermarkets, regional distributors, wholesalers, and hospitality buyers across India to match brand assortments, case quantities, and commercial terms.',
    focus: 'Distributor onboarding, key account support & trade enquiries',
    icon: Users,
  },
  {
    index: '03',
    title: 'Supply Chain & Logistics',
    subtitle: 'Warehousing & Pan-India Dispatch',
    description:
      'Coordinates import handling, temperature-aware storage, stock rotation, and dependable dispatch schedules from our Hyderabad headquarters to trade partners nationwide.',
    focus: 'Inventory readiness, cold-chain care & timely nationwide delivery',
    icon: Truck,
  },
  {
    index: '04',
    title: 'Marketing, Quality & Compliance',
    subtitle: 'FSSAI Governance & Shelf Readiness',
    description:
      'Oversees quality verification, regulatory labelling, and brand presentation so every imported product arrives compliant and ready for Indian shelves.',
    focus: `FSSAI compliance (Lic. ${COMPANY_INFO.fssaiNumber}) & brand activation`,
    icon: ShieldCheck,
  },
] as const;

const OPERATING_PRINCIPLES = [
  {
    index: '01',
    title: 'Direct Trade Accountability',
    detail:
      'Every enquiry is handled directly by our Hyderabad trade desk—connecting buyers with the right sales and dispatch specialists without unnecessary layers.',
    icon: PackageCheck,
  },
  {
    index: '02',
    title: 'Global Sourcing Discipline',
    detail:
      'We coordinate across international origins so stock availability, shelf-life standards, and product variety remain consistent for our partners.',
    icon: Globe,
  },
  {
    index: '03',
    title: 'Built Around Long-Term Relationships',
    detail:
      'Good products deserve dependable execution. Our team focuses on repeat trust with both the global brands we represent and businesses across India.',
    icon: Users,
  },
] as const;

export function OurTeamPage({ onNavigate }: OurTeamPageProps) {
  return (
    <div className="ri-page">
      {/* Porcelain Ivory Asymmetric Broadsheet Masthead */}
      <section
        data-morph-id="team-header-bg"
        className="relative bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/16 pt-12 sm:pt-16 lg:pt-20 pb-14 sm:pb-18"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2.5 type-meta text-[#645A52]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#651F2D] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true" className="text-[#B49A70]">/</span>
            <span className="text-[#28231F] font-medium">Our Team</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-3.5">
                <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
                <p data-morph-id="team-eyebrow" className="type-kicker text-[#7A633E]">
                  Our People · Founded in {COMPANY_INFO.foundedYear} · {COMPANY_INFO.city}, India
                </p>
              </div>
              <h1
                data-morph-id="team-title"
                className="font-display font-normal text-[#28231F] text-[clamp(2.65rem,5.2vw,4.9rem)] leading-[0.94] tracking-[-0.028em] max-w-[18ch]"
              >
                The Team Powering{' '}
                <span className="italic text-[#651F2D]">Ratan Impex</span> Across India.
              </h1>
            </div>

            <div className="lg:col-span-4 lg:border-l lg:border-[#28231F]/16 lg:pl-8 space-y-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7A633E]">
                Leadership &amp; Operations
              </p>
              <p className="type-body-sm text-[#645A52]">
                Behind our operations is an experienced team working across sales, marketing, supply
                chain, and logistics—ensuring international brands reach businesses across India
                dependably.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Editorial Portraits — Tanish Jain & Kamlesh Jain */}
      <TeamPortraitExhibition />

      {/* Functional Corporate Divisions */}
      <section className="pt-18 sm:pt-26 pb-14 sm:pb-16 md:pb-8 bg-[#F4EFE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 md:space-y-2">
          <div className="max-w-2xl space-y-3.5">
            <p className="type-kicker text-[#7A633E]">
              Hyderabad Headquarters · Specialized Divisions
            </p>
            <h2 className="type-section-title text-[#28231F]">
              Coordinated Expertise From Origin to Shelf.
            </h2>
            <p className="type-body text-[#28231F]/84 max-w-[60ch]">
              Operating out of Goshamahal, Hyderabad since {COMPANY_INFO.foundedYear}, our team
              brings together commercial planning, trade partner support, and nationwide logistics
              execution under one roof.
            </p>
          </div>

          <DivisionStackShowcase divisions={TEAM_DIVISIONS} />
        </div>
      </section>

      {/* Operating Culture Ledger */}
      <section className="py-18 sm:py-26 bg-[#FAF7F1] border-t border-[#B49A70]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="type-kicker text-[#7A633E]">How We Work</p>
            <h2 className="type-section-title text-[#28231F]">
              Built for Reliable B2B Partnerships.
            </h2>
            <p className="type-body text-[#28231F]/84 max-w-[50ch]">
              Whether you are a supermarket buyer exploring international stock, a regional
              distributor adding new brands, or a brand principal entering India, our team keeps
              communication straightforward and responsive.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/contact/')}
                className="ri-btn-primary"
              >
                <span>Connect With Our Team</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/about-us/')}
                className="ri-btn-secondary"
              >
                <span>About Ratan Impex</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#B49A70]/26 border-t border-b border-[#B49A70]/34">
            {OPERATING_PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.index} className="py-6 sm:py-7 flex items-start gap-4 sm:gap-6">
                  <div className="w-10 h-10 rounded-[2px] bg-[#F4EFE5] border border-[#B49A70]/38 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-[#28231F]" strokeWidth={1.6} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-baseline gap-3">
                      <span className="type-mono-index text-[#7A633E]">{item.index}</span>
                      <h3 className="type-card-title text-[#28231F]">{item.title}</h3>
                    </div>
                    <p className="type-body-sm text-[#645A52] max-w-[60ch]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Direct Hyderabad Trade Desk Salon — Muted Burgundy Editorial Band */}
      <section className="py-20 sm:py-26 bg-[#651F2D] text-[#FAF7F1] border-t border-[#4E1622]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="w-7 h-px bg-[#CDB994]" />
              <p className="type-kicker text-[#E4D5BA]">Hyderabad Trade Desk</p>
            </div>
            <h2 className="font-display font-normal text-[clamp(2.15rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.022em] text-[#FAF7F1]">
              Reach Our Sales &amp;{' '}
              <span className="italic text-[#E4D5BA]">Distribution Team Directly.</span>
            </h2>
            <p className="type-lead text-[#FAF7F1]/84 max-w-2xl">
              Speak with our team in Goshamahal, Hyderabad for wholesale enquiries, catalogue
              guidance, international brand partnerships, and regional supply coordination across
              India.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/contact/?buyerType=distributor')}
                className="min-h-[46px] inline-flex items-center gap-2 px-5 py-3 bg-[#FAF7F1] hover:bg-[#EFE7DA] text-[#1D1916] font-sans text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                <span>Trade &amp; Distributor Desk</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact/?buyerType=brand-partner')}
                className="min-h-[46px] inline-flex items-center gap-2 px-5 py-3 border border-[#FAF7F1]/42 hover:border-[#E4D5BA] text-[#FAF7F1] font-sans text-[11px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                <span>International Brand Partners</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FAF7F1] text-[#28231F] border border-[#B49A70]/45 p-6 sm:p-8 space-y-6 shadow-[0_24px_56px_-26px_rgba(20,10,12,0.52)]">
            <div className="space-y-4 type-body-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#645A52]">Telephone</p>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    onClick={() => trackPhoneClick('our_team_page')}
                    className="font-medium text-[#28231F] hover:text-[#651F2D] tabular-nums transition-colors"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#645A52]">Email</p>
                  <a
                    href={COMPANY_INFO.emailHref}
                    onClick={() => trackEmailClick('our_team_page')}
                    className="font-medium text-[#28231F] hover:text-[#651F2D] break-all transition-colors"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#645A52]">Office Address</p>
                  <p className="text-[#28231F]/85">{COMPANY_INFO.addressLines[0]}</p>
                  <p className="text-[#28231F]/85">{COMPANY_INFO.addressLines[1]}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#645A52]">Business Hours</p>
                  <p className="text-[#28231F]/85">{COMPANY_INFO.businessHours}</p>
                </div>
              </div>
            </div>

            <a
              href={COMPANY_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('our_team_page', 'team_enquiry')}
              className="ri-btn-primary w-full"
            >
              <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span>Message Us on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
