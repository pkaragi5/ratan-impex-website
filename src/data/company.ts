export const COMPANY_INFO = {
  legalName: 'Ratan Impex Pvt. Ltd.',
  shortName: 'Ratan Impex',
  businessLine: 'Importer and distributor of international confectionery, biscuits and beverages',
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  foundedYear: 2009,
  distributionReach: 'Delivering across India',
  phoneDisplay: '+91 80747 05165',
  phoneHref: 'tel:+918074705165',
  whatsappHref: 'https://wa.me/918074705165',
  email: 'customercare@ratanimpex.com',
  emailHref: 'mailto:customercare@ratanimpex.com',
  instagramHandle: '@ratanimpexpvtltd',
  instagramHref: 'https://instagram.com/ratanimpexpvtltd',
  addressLines: [
    '5-5-1045/1, Flat No.203, 2nd Floor',
    'Goshamahal, Hyderabad 500012, India',
  ],
  businessHours: 'Monday to Saturday, 10 AM to 6 PM',
  fssaiNumber: '10017047000778',
} as const;

export const MANDATORY_PLACEHOLDERS = [
  { label: 'FSSAI Number', value: '10017047000778', scope: 'Regulatory & Food Safety' },
  { label: 'Distributor Count', value: '150+', scope: 'Distribution Network Scale' },
  { label: 'States Served', value: '25+', scope: 'Geographic Coverage Metrics' },
] as const;
