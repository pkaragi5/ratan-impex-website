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
import { COMPANY_INFO, EDITORIAL_IMAGES } from '../data/brands';
import { TeamPortraitExhibition } from '../components/TeamPortraitExhibition';
import { DivisionStackShowcase } from '../components/DivisionStackShowcase';
import {
  trackEmailClick,
  trackPhoneClick,
  trackWhatsAppClick,
} from '../utils/analytics';
import { GsapReveal } from '../utils/gsapMotion';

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
        className="relative bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/16 ri-page-hero"
      >
        <div className="ri-container space-y-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#574C45]"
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
            <span aria-hidden="true" className="text-[#7A633E]">/</span>
            <span className="text-[#28231F] font-medium">Our Team</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h1
                data-morph-id="team-title"
                className="type-display-hero text-[#28231F] max-w-[18ch]"
              >
                The Team Powering{' '}
                <span className="italic text-[#651F2D]">Ratan Impex</span> Across India.
              </h1>
              <p className="type-body text-[#574C45] max-w-[54ch]">
                Behind our operations is an experienced team working across sales, marketing, supply
                chain, and logistics—ensuring international brands reach businesses across India
                dependably.
              </p>
            </div>

            <div className="lg:col-span-5">
              <figure className="relative overflow-hidden rounded-2xl border border-[#B49A70]/36 bg-[#1D1916] shadow-[0_22px_50px_-28px_rgba(29,25,22,0.28)]">
                <img
                  src={EDITORIAL_IMAGES.warehouseHero}
                  alt="Ratan Impex warehousing and nationwide trade operations in Hyderabad"
                  width={800}
                  height={533}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] object-cover block"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(29,25,22,0.04)_0%,rgba(29,25,22,0.34)_100%)]"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Editorial Portraits — Tanish Jain & Kamlesh Jain */}
      <TeamPortraitExhibition />

      {/* Functional Corporate Divisions */}
      <section className="ri-section-compact md:pb-8 bg-[#F4EFE5]">
        <div className="ri-container space-y-8 md:space-y-2">
          <GsapReveal y={18} className="max-w-2xl space-y-4">
            <h2 className="type-section-title text-[#28231F]">
              Coordinated Expertise From Origin to Shelf.
            </h2>
            <p className="type-body text-[#28231F]/84 max-w-[60ch]">
              Operating out of Goshamahal, Hyderabad since {COMPANY_INFO.foundedYear}, our team
              brings together commercial planning, trade partner support, and nationwide logistics
              execution under one roof.
            </p>
          </GsapReveal>

          <DivisionStackShowcase divisions={TEAM_DIVISIONS} />
        </div>
      </section>

      {/* Operating Culture Ledger */}
      <section className="ri-section-compact bg-[#FAF7F1] border-t border-[#B49A70]/30">
        <div className="ri-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <GsapReveal y={20} className="lg:col-span-5 space-y-4">
            <h2 className="type-section-title text-[#28231F]">
              Built for Reliable B2B Partnerships.
            </h2>
            <p className="type-body text-[#28231F]/84 max-w-[50ch]">
              Whether you are a supermarket buyer exploring international stock, a regional
              distributor adding new brands, or a brand principal entering India, our team keeps
              communication straightforward and responsive.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/contact/')}
                className="ri-btn-primary"
              >
                <span>Connect With Our Team</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/about-us/')}
                className="ri-btn-secondary"
              >
                <span>About Ratan Impex</span>
              </button>
            </div>
          </GsapReveal>

          <div className="lg:col-span-7 divide-y divide-[#B49A70]/26 border-t border-b border-[#B49A70]/34">
            {OPERATING_PRINCIPLES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <GsapReveal
                  key={item.index}
                  y={16}
                  delay={idx * 0.06}
                  className="py-6 flex items-start gap-4 sm:gap-6"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F4EFE5] border border-[#B49A70]/38 flex items-center justify-center shrink-0 mt-1 shadow-xs">
                    <Icon className="w-4 h-4 text-[#28231F]" strokeWidth={1.6} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="type-card-title text-[#28231F]">{item.title}</h3>
                    <p className="type-body-sm text-[#574C45] max-w-[60ch]">
                      {item.detail}
                    </p>
                  </div>
                </GsapReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Direct Hyderabad Trade Desk Salon — Muted Burgundy Editorial Band */}
      <section className="ri-section-compact bg-[#651F2D] text-[#FAF7F1] border-t border-[#4E1622]">
        <div className="ri-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <GsapReveal y={20} className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="w-8 h-px bg-[#CDB994]" />
              <p className="type-kicker text-[#E4D5BA]">Hyderabad Trade Desk</p>
            </div>
            <h2 className="type-section-title text-[#FAF7F1]">
              Reach Our Sales &amp;{' '}
              <span className="italic text-[#E4D5BA]">Distribution Team Directly.</span>
            </h2>
            <p className="type-lead text-[#FAF7F1]/86 max-w-2xl">
              Speak with our team in Goshamahal, Hyderabad for wholesale enquiries, catalogue
              guidance, international brand partnerships, and regional supply coordination across
              India.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/contact/?buyerType=distributor')}
                className="min-h-[48px] inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-[linear-gradient(180deg,#FFFFFF_0%,#F5EFE4_100%)] hover:brightness-105 text-[#1D1916] border border-[#FAF7F1]/80 type-btn whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_26px_-12px_rgba(78,22,34,0.52)] hover:-translate-y-0.5 active:scale-[0.985] transition-[transform,filter] cursor-pointer"
              >
                <span>Trade &amp; Distributor Desk</span>
                <ArrowRight className="w-4 h-4 text-[#651F2D] shrink-0" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact/?buyerType=brand-partner')}
                className="ri-btn-gold-outline"
              >
                <span>International Brand Partners</span>
              </button>
            </div>
          </GsapReveal>

          <GsapReveal
            y={20}
            delay={0.08}
            className="lg:col-span-5 ri-panel text-[#28231F] p-6 sm:p-8 space-y-6 shadow-[0_28px_60px_-24px_rgba(78,22,34,0.52)]"
          >
            <div className="space-y-4 type-body-sm">
              <div className="flex items-start gap-4">
                <Phone className="w-4 h-4 text-[#6B5330] mt-1 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#574C45]">Telephone</p>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    onClick={() => trackPhoneClick('our_team_page')}
                    className="font-medium text-[#28231F] hover:text-[#651F2D] tabular-nums transition-colors"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="w-4 h-4 text-[#6B5330] mt-1 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#574C45]">Email</p>
                  <a
                    href={COMPANY_INFO.emailHref}
                    onClick={() => trackEmailClick('our_team_page')}
                    className="font-medium text-[#28231F] hover:text-[#651F2D] break-all transition-colors"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="w-4 h-4 text-[#6B5330] mt-1 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#574C45]">Office Address</p>
                  <p className="text-[#28231F]/85">{COMPANY_INFO.addressLines[0]}</p>
                  <p className="text-[#28231F]/85">{COMPANY_INFO.addressLines[1]}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-4 h-4 text-[#6B5330] mt-1 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#574C45]">Business Hours</p>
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
          </GsapReveal>
        </div>
      </section>
    </div>
  );
}
