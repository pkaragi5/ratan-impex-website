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
      {/* Architectural Deep Burgundy Header */}
      <section
        data-morph-id="team-header-bg"
        className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-30 lg:pt-32 pb-14 sm:pb-18"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#F6EFE4]/84"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#DFC28D] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#DFC28D] font-medium">Our Team</span>
          </nav>

          <p data-morph-id="team-eyebrow" className="type-kicker text-[#DFC28D]">
            Our People · Founded in {COMPANY_INFO.foundedYear} · {COMPANY_INFO.city}, India
          </p>
          <h1 data-morph-id="team-title" className="type-hero-page-title text-[#FFF9F0] max-w-3xl">
            The Team Powering Ratan Impex Across India.
          </h1>
          <p className="type-lead text-[#F6EFE4]/82 max-w-2xl">
            Behind our operations is an experienced team working across sales, marketing, supply
            chain, and logistics—ensuring international brands reach businesses across India
            dependably.
          </p>
        </div>
      </section>

      {/* Featured Editorial Portraits — Tanish Jain & Kamlesh Jain */}
      <TeamPortraitExhibition />

      {/* Functional Corporate Divisions */}
      <section className="py-18 sm:py-26 bg-[#F6EFE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          <div className="max-w-2xl space-y-3.5">
            <p className="type-kicker text-[#7B1E2E]">
              Hyderabad Headquarters · Specialized Divisions
            </p>
            <h2 className="type-section-title text-[#231510]">
              Coordinated Expertise From Origin to Shelf.
            </h2>
            <p className="type-body text-[#2B1B15]/84 max-w-[60ch]">
              Operating out of Goshamahal, Hyderabad since {COMPANY_INFO.foundedYear}, our team
              brings together commercial planning, trade partner support, and nationwide logistics
              execution under one roof.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {TEAM_DIVISIONS.map((division, idx) => {
              const Icon = division.icon;
              return (
                <article
                  key={division.index}
                  data-morph-id={`team-panel-${idx}`}
                  className="bg-[#FFFDF9] border border-[#C49A52]/34 hover:border-[#C49A52]/75 rounded-[6px] p-7 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-200"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 type-mono-index text-[#7B1E2E]">
                        <span>{division.index}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans uppercase tracking-[0.12em] text-[11px] font-semibold text-[#5F5047]">
                          {division.subtitle}
                        </span>
                      </span>
                      <span className="w-10 h-10 rounded-[4px] bg-[#F6EFE4] border border-[#C49A52]/40 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#5A1522]" strokeWidth={1.6} />
                      </span>
                    </div>

                    <h3 className="type-subsection-title text-[#231510]">
                      {division.title}
                    </h3>

                    <p className="type-body-sm text-[#2B1B15]/84">
                      {division.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#C49A52]/26">
                    <p className="type-meta text-[#5F5047]">
                      <span className="font-semibold text-[#231510]">Core Focus: </span>
                      {division.focus}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Operating Culture Ledger */}
      <section className="py-18 sm:py-26 bg-[#FFFDF9] border-t border-[#C49A52]/32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="type-kicker text-[#7B1E2E]">How We Work</p>
            <h2 className="type-section-title text-[#231510]">
              Built for Reliable B2B Partnerships.
            </h2>
            <p className="type-body text-[#2B1B15]/84 max-w-[50ch]">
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

          <div className="lg:col-span-7 divide-y divide-[#C49A52]/28 border-t border-b border-[#C49A52]/36">
            {OPERATING_PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.index} className="py-6 sm:py-7 flex items-start gap-4 sm:gap-6">
                  <div className="w-10 h-10 rounded-[4px] bg-[#F6EFE4] border border-[#C49A52]/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-[#5A1522]" strokeWidth={1.6} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-baseline gap-3">
                      <span className="type-mono-index text-[#7B1E2E]">{item.index}</span>
                      <h3 className="type-card-title text-[#231510]">{item.title}</h3>
                    </div>
                    <p className="type-body-sm text-[#5F5047] max-w-[60ch]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Direct Hyderabad Trade Desk Contact Band */}
      <section className="py-18 sm:py-24 bg-[#F6EFE4] border-t border-[#C49A52]/34">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="type-kicker text-[#7B1E2E]">Hyderabad Trade Desk</p>
            <h2 className="type-section-title text-[#231510]">
              Reach Our Sales &amp; Distribution Team Directly.
            </h2>
            <p className="type-lead text-[#5F5047] max-w-2xl">
              Speak with our team in Goshamahal, Hyderabad for wholesale enquiries, catalogue
              guidance, and regional supply coordination across India.
            </p>
          </div>

          <div className="lg:col-span-5 ri-panel p-6 sm:p-8 space-y-6">
            <div className="space-y-4 type-body-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#5F5047]">Telephone</p>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    onClick={() => trackPhoneClick('our_team_page')}
                    className="font-medium text-[#231510] hover:text-[#5A1522] tabular-nums transition-colors"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#5F5047]">Email</p>
                  <a
                    href={COMPANY_INFO.emailHref}
                    onClick={() => trackEmailClick('our_team_page')}
                    className="font-medium text-[#231510] hover:text-[#5A1522] break-all transition-colors"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#5F5047]">Office Address</p>
                  <p className="text-[#2B1B15]/85">{COMPANY_INFO.addressLines[0]}</p>
                  <p className="text-[#2B1B15]/85">{COMPANY_INFO.addressLines[1]}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                <div>
                  <p className="type-meta text-[#5F5047]">Business Hours</p>
                  <p className="text-[#2B1B15]/85">{COMPANY_INFO.businessHours}</p>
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
