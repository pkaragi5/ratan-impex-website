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
      'Guides Ratan Impex’s growth strategy since 2005, selecting recognised global confectionery, biscuit, and beverage brands suited to Indian retail and consumer preferences.',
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
    <div className="bg-white text-[#260B13]">
      {/* Header */}
      <section className="bg-[#260B13] text-[#F5EBDD] py-14 sm:py-20 border-b border-[#C6A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#D8CBC4]/75"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#F5EBDD] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#C6A46A]">Our Team</span>
          </nav>

          <p className="type-kicker text-[#C6A46A]">
            Our People · Founded in {COMPANY_INFO.foundedYear} · {COMPANY_INFO.city}, India
          </p>
          <h1 className="type-hero-page-title max-w-3xl">
            The Team Powering Ratan Impex Across India.
          </h1>
          <p className="type-lead text-[#D8CBC4] max-w-2xl">
            Behind our operations is an experienced team working across sales, marketing, supply
            chain and logistics—ensuring international brands reach businesses across India
            dependably.
          </p>
        </div>
      </section>

      {/* Functional Teams Grid */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-4">
            <p className="type-kicker text-[#9C7B42]">
              Hyderabad Headquarters · Specialized Divisions
            </p>
            <h2 className="type-section-title text-[#260B13]">
              Coordinated Expertise From Origin to Shelf.
            </h2>
            <p className="type-body text-[#260B13]/78 max-w-[62ch]">
              Operating out of Goshamahal, Hyderabad since {COMPANY_INFO.foundedYear}, our team
              brings together commercial planning, trade partner support, and nationwide logistics
              execution under one roof.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {TEAM_DIVISIONS.map((division) => {
              const Icon = division.icon;
              return (
                <article
                  key={division.index}
                  className="bg-white border border-[#E7DDD1] rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-200 hover:border-[#C6A46A]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 type-mono-index text-[#9C7B42]">
                        <span>{division.index}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans uppercase tracking-[0.12em] text-[11px] font-medium text-[#42121F]">
                          {division.subtitle}
                        </span>
                      </span>
                      <span className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-[#E7DDD1] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#42121F]" strokeWidth={1.5} />
                      </span>
                    </div>

                    <h3 className="type-subsection-title text-[#260B13]">
                      {division.title}
                    </h3>

                    <p className="type-body text-[#260B13]/78">
                      {division.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFE7DC]">
                    <p className="type-meta text-[#260B13]/65">
                      <span className="font-medium text-[#42121F]">Core Focus: </span>
                      {division.focus}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Operating Culture & How Our Team Works */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#E7DDD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="type-kicker text-[#9C7B42]">
              How We Work Together
            </p>
            <h2 className="type-section-title text-[#260B13]">
              Built for Reliable B2B Partnerships.
            </h2>
            <p className="type-body text-[#260B13]/78 max-w-[52ch]">
              Whether you are a supermarket buyer exploring international stock, a regional
              distributor adding new brands, or a brand principal entering India, our team keeps
              communication straightforward and responsive.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/contact/')}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] type-btn transition-colors cursor-pointer"
              >
                <span>Connect With Our Team</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/about-us/')}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-[#E7DDD1] hover:border-[#C6A46A] text-[#260B13] type-btn transition-colors cursor-pointer"
              >
                <span>About Ratan Impex</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E7DDD1] border-t border-b border-[#E7DDD1]">
            {OPERATING_PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.index} className="py-6 sm:py-7 flex items-start gap-4 sm:gap-6">
                  <div className="w-10 h-10 rounded-full bg-[#FAF7F2] border border-[#E7DDD1] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-[#42121F]" strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-baseline gap-3">
                      <span className="type-mono-index text-[#9C7B42]">{item.index}</span>
                      <h3 className="type-card-title text-[#260B13]">{item.title}</h3>
                    </div>
                    <p className="type-body-sm text-[#260B13]/75 max-w-[60ch]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Direct Hyderabad Trade Desk Contact */}
      <section className="py-16 sm:py-24 bg-[#1B060D] text-[#F5EBDD] border-t border-[#C6A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="type-kicker text-[#C6A46A]">
              Hyderabad Trade Desk
            </p>
            <h2 className="type-section-title text-[#F5EBDD]">
              Reach Our Sales &amp; Distribution Team Directly.
            </h2>
            <p className="type-lead text-[#D8CBC4] max-w-2xl">
              Speak with our team in Goshamahal, Hyderabad for wholesale enquiries, catalogue
              guidance, and regional supply coordination across India.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#260B13] border border-[#C6A46A]/25 rounded-lg p-6 sm:p-8 space-y-5">
            <div className="space-y-3.5 type-body-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="type-meta text-[#D8CBC4]/70">Telephone</p>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    onClick={() => trackPhoneClick('our_team_page')}
                    className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] tabular-nums transition-colors"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="type-meta text-[#D8CBC4]/70">Email</p>
                  <a
                    href={COMPANY_INFO.emailHref}
                    onClick={() => trackEmailClick('our_team_page')}
                    className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] break-all transition-colors"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="type-meta text-[#D8CBC4]/70">Office Address</p>
                  <p className="text-[#D8CBC4]">{COMPANY_INFO.addressLines[0]}</p>
                  <p className="text-[#D8CBC4]">{COMPANY_INFO.addressLines[1]}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="type-meta text-[#D8CBC4]/70">Business Hours</p>
                  <p className="text-[#D8CBC4]">{COMPANY_INFO.businessHours}</p>
                </div>
              </div>
            </div>

            <a
              href={COMPANY_INFO.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('our_team_page', 'team_enquiry')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] type-btn transition-colors"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
              <span>Message Us on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
