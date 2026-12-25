export type ExportStatusConfig = {
  label: string;
  title: string;
  body: string;
  linkLabel: string;
  issuer?: string;
  policy?: string;
  certificateNumber?: string;
  validUntil?: string;
};

export const EXPORT_STATUS: ExportStatusConfig = {
  label: 'Export status',
  title: 'Two-Star Export House',
  body:
    'Export-house documentation and buyer shipment instructions support an orderly dispatch process.',
  linkLabel: 'See the documents we prepare',
  issuer: '',
  policy: '',
  certificateNumber: '',
  validUntil: '',
};
