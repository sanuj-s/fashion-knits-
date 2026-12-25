import exportDataJson from '../../data/export-data.json';

export type ExportStatus = 'open' | 'review' | 'restricted' | 'domestic';
export type FreightMode = 'sea' | 'air';
export type ExportTerm = 'FOB' | 'CIF' | 'FCA' | 'CPT' | 'DDP';
export type DayRange = [number, number];

export type ExportGateway = {
  name: string;
  lat: number;
  lon: number;
};

export type ExportAirport = ExportGateway & {
  iata: string;
};

export type ExportCountry = {
  name: string;
  continent: string;
  status: ExportStatus;
  lane: string | null;
  seaGateway: ExportGateway | null;
  altPorts?: string[];
  airport: ExportAirport | null;
  landlocked: boolean;
  inland: { mode: string; days: DayRange } | null;
  tradeAgreement: string | null;
  notes?: string[];
  statusMessageOverride?: string;
};

export type ExportLane = {
  label: string;
  sea: { days: DayRange; routingNote?: string };
  air: { days: DayRange; routingNote?: string };
};

export type ExportTerms = {
  sea: { offered: ExportTerm[]; default: ExportTerm };
  air: { offered: ExportTerm[]; default: ExportTerm };
  onRequest: ExportTerm[];
  standard: string;
  table: Record<ExportTerm, {
    label: string;
    modes: FreightMode[];
    onRequest?: boolean;
    rows: {
      exportClearance: string;
      mainFreight: string;
      insurance: string;
      importClearanceAndDuties: string;
      deliveryToDoor: string;
    };
    risk: string;
  }>;
  closing: string;
};

export type ExportJourneyStep = {
  key: string;
  title: string;
  detail: string;
};

export type ExportGlobal = {
  review: boolean;
  origin: { city: string; state: string; country: string; lat: number; lon: number; timezone: string };
  production: { sampleDays: DayRange; bulkDays: DayRange; repeatDays: DayRange; basis: string };
  moq: { perStyle: number | null; perColourMin: number | null; maxColoursPerStyle: number | null; note: string };
  payment: { standard: string; alternative: string };
  preCarriage: {
    seaPorts: Array<{ name: string; roadHours: DayRange; primary?: boolean }>;
    airports: Array<{ name: string; iata: string; roadHours: DayRange; primary?: boolean }>;
    note: string;
  };
  transitBasis: Record<FreightMode, string>;
  terms: ExportTerms;
  documents: { weProvide: string[]; youArrange: string[] };
  journey: Record<FreightMode, ExportJourneyStep[]>;
  faqs: Array<{ q: string; a: string }>;
  contact: { whatsappNumber: string | null; replyHours: number | null; todo?: string };
};

export type ExportStatusMessage = { title: string; body: string };

export type ExportDataFile = {
  meta: { asOf: string; [key: string]: unknown };
  global: ExportGlobal;
  lanes: Record<string, ExportLane>;
  statusMessages: Record<Exclude<ExportStatus, 'open'>, ExportStatusMessage>;
  countries: Record<string, ExportCountry>;
};

export type CountryExportData = {
  iso2: string | null;
  country: ExportCountry | null;
  lane: ExportLane | null;
  global: ExportGlobal;
  statusMessage: ExportStatusMessage | null;
};

const exportData = exportDataJson as unknown as ExportDataFile;
let warnedAboutMissingWhatsApp = false;

/**
 * The cached Natural Earth asset exposes alpha2 values normalized from ISO_A2_EH.
 * Use those values to look up the single export-data country record for a market.
 */
export function getCountryExportData(iso2?: string | null): CountryExportData {
  if (!warnedAboutMissingWhatsApp && !exportData.global.contact.whatsappNumber && typeof window !== 'undefined') {
    console.warn('[export] global.contact.whatsappNumber is null; WhatsApp actions are hidden.');
    warnedAboutMissingWhatsApp = true;
  }

  const normalizedIso2 = iso2?.trim().toUpperCase() || null;
  const country = normalizedIso2 ? exportData.countries[normalizedIso2] ?? null : null;
  const lane = country?.lane ? exportData.lanes[country.lane] ?? null : null;
  const statusMessage = country
    ? country.statusMessageOverride
      ? { title: country.statusMessageOverride, body: '' }
      : country.status === 'open'
        ? null
        : exportData.statusMessages[country.status]
    : null;

  return {
    iso2: normalizedIso2,
    country,
    lane,
    global: exportData.global,
    statusMessage,
  };
}
