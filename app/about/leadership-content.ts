export const MD_FULL_NAME = 'R. Ramu';

export const MD_NOTE = {
  paragraphs: [
    "Since 1990, Fashion Knits has made knitted and woven garments. We believe lasting partnerships are built on product understanding, consistent workmanship, transparent communication and a commitment to our buyers' requirements.",
    "Our responsibility extends beyond completing an order. It is to understand each buyer's expectations, work closely with the people and partners involved in production, and build relationships that can grow over time.",
    'As the apparel industry evolves, we remain focused on strengthening our capabilities, responding to changing material and product requirements, and contributing positively to the industry ecosystem in which we operate.',
  ],
};

type ConsentValue = { value: string; consentToPublish: boolean };

export const leadership: {
  buyerRole: string;
  contact: {
    phone: ConsentValue;
    whatsapp: ConsentValue;
    email: ConsentValue;
    visitNote: ConsentValue;
  };
} = {
  buyerRole: '',
  contact: {
    phone: { value: '', consentToPublish: false },
    whatsapp: { value: '', consentToPublish: false },
    email: { value: '', consentToPublish: false },
    visitNote: { value: '', consentToPublish: false },
  },
};

export const PUBLIC_APPOINTMENTS = [
  {
    number: '01',
    role: 'EC Member & Arbitration Council Chairman',
    organization: "Tiruppur Exporters' Association (TEA)",
    recordName: MD_FULL_NAME,
    organizationContext:
      'TEA represents knitwear exporters and supports buyer-supplier connections and member dispute resolution.',
    appointmentSource: 'https://www.tea-india.org/news-board/tea-news/16867-tiruppur-textile-cluster-should-create-5-lakh-new-jobs-govt-to-support-exporters-piyush-goyal-12-february-2026',
    contextSource: 'https://tea-india.org/about-tea/vision',
  },
  {
    number: '02',
    role: 'Director · Board of Directors',
    organization: 'Apparel, Made-Ups & Home Furnishing Sector Skill Council (AMHSSC)',
    recordName: MD_FULL_NAME,
    organizationContext:
      'AMHSSC develops skills, occupational standards and certification across apparel, made-ups and home furnishings.',
    appointmentSource: 'https://www.sscamh.com/en/board-members-of-amhssc',
    contextSource: 'https://www.sscamh.com/en/about-us',
  },
  {
    number: '03',
    role: 'Director',
    organization: 'Netaji Apparel Park',
    recordName: MD_FULL_NAME,
    organizationContext:
      'Netaji Apparel Park develops apparel manufacturing facilities and supporting industrial and social infrastructure.',
    appointmentSource: 'https://netajiapparelpark.in/directors.php',
    contextSource: 'https://netajiapparelpark.in/',
  },
] as const;
