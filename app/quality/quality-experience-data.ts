import { ClipboardCheck, PackageCheck, Ruler, Search, Shirt, SwatchBook } from 'lucide-react';

export const QUALITY_INPUTS = [
  {
    title: 'Approved sample & tech pack',
    detail: 'Start with one shared product reference: the approved sample, current tech pack, construction notes and revision history.',
    reference: 'Agree which version is the controlling reference before production planning.',
  },
  {
    title: 'Measurements & size specifications',
    detail: 'Define the points of measure, size range, measurement method and tolerances for the garment programme.',
    reference: 'Share the buyer’s measurement chart and confirm tolerances for each point of measure.',
  },
  {
    title: 'Fabric composition & materials',
    detail: 'Clarify fibre content, fabric construction, weight, hand feel and any material restrictions relevant to the order.',
    reference: 'Identify the approved material reference and any required verification or test method.',
  },
  {
    title: 'Stitching, construction & finish',
    detail: 'Document seam and stitch expectations, garment construction, trims and the finish expected on the approved sample.',
    reference: 'Use the sample, construction details and workmanship notes as the agreed comparison point.',
  },
  {
    title: 'Colour, artwork & branding',
    detail: 'Align colour references, artwork placement, print or embellishment details, labels and branding components.',
    reference: 'Record approved shade, artwork and component references, including placement where specified.',
  },
  {
    title: 'Buyer tests & compliance',
    detail: 'Identify product, destination-market and buyer-specific test or restricted-substance requirements early.',
    reference: 'Confirm the buyer protocol, applicable RSL version, test method and who will arrange testing.',
  },
] as const;

export const QUALITY_JOURNEY = [
  {
    title: 'Development & specification',
    description: 'The brief, approved sample and technical documents establish the intended product and the criteria that matter to the buyer.',
  },
  {
    title: 'Production readiness',
    description: 'Material, construction, colour, components and any buyer-required tests are aligned before the order moves into bulk planning.',
  },
  {
    title: 'In-production quality',
    description: 'Reviewing work during production can help teams notice workmanship or specification differences while there is time to respond.',
  },
  {
    title: 'Finished garment review',
    description: 'Final visual, measurement, labelling and packing checks can be compared with the agreed order requirements.',
  },
] as const;

export const GARMENT_DETAILS = [
  {
    title: 'Measurement & fit',
    icon: Ruler,
    what: 'Compare the garment with the approved specification using its stated points of measure and tolerances.',
    why: 'Measurement consistency affects fit, grading and how a style performs across its size range.',
    agree: 'Measurement chart, method, sample condition and tolerances for each point of measure.',
  },
  {
    title: 'Stitching & seams',
    icon: Search,
    what: 'Review seam construction, stitch appearance, joins and visible workmanship against the approved construction.',
    why: 'Construction details influence appearance, comfort and garment performance in wear.',
    agree: 'Construction notes, approved sample and any buyer workmanship reference.',
  },
  {
    title: 'Fabric appearance',
    icon: SwatchBook,
    what: 'Look at the fabric surface, construction, hand feel and visible condition in the finished garment.',
    why: 'Surface character and fabric behaviour help define how the product looks and feels.',
    agree: 'Approved material reference, composition, weight and any relevant visual criteria.',
  },
  {
    title: 'Colour & shade',
    icon: SwatchBook,
    what: 'Compare colour with the agreed reference and identify whether shade testing is required for the product.',
    why: 'Shade variation can change the look of a style across panels, components or production lots.',
    agree: 'Approved shade standard, tolerance and buyer-required test method where applicable.',
  },
  {
    title: 'Finishing & presentation',
    icon: Shirt,
    what: 'Review the garment’s visible condition and presentation against the approved sample and finishing notes.',
    why: 'Finishing details shape the first impression of a garment when it reaches the buyer or wearer.',
    agree: 'Finishing reference, garment condition criteria and any presentation requirements.',
  },
  {
    title: 'Labels, trims & branding',
    icon: ClipboardCheck,
    what: 'Check the specified labels and trims, their identity and placement against the buyer’s instructions.',
    why: 'Correct components and placement support product identification and brand presentation.',
    agree: 'Approved component list, artwork, label content and placement references.',
  },
  {
    title: 'Packing & order presentation',
    icon: PackageCheck,
    what: 'Align folding, polybag or other packing, carton information and assortment details with the order.',
    why: 'Clear packing instructions help keep finished goods organised for receipt and onward handling.',
    agree: 'Packing method, labels, carton marks, assortment and shipment documentation requirements.',
  },
] as const;

export const TEST_TOPICS = [
  {
    title: 'Dimensional stability',
    description: 'A buyer may specify shrinkage or dimensional-change evaluation after a defined care or conditioning process, especially where fabric relaxation can affect fit.',
    reference: 'Agree the method, conditioning, sample and allowable change for the product.',
  },
  {
    title: 'Colourfastness',
    description: 'Colour transfer or change may need assessment for the intended use, material, colour and care conditions.',
    reference: 'Confirm the relevant exposure, test method, performance level and shade reference.',
  },
  {
    title: 'Composition & fabric weight',
    description: 'Fibre composition and fabric weight can be important to product description, material approval and buyer specification.',
    reference: 'Agree the verified material reference, sampling approach and applicable method.',
  },
  {
    title: 'Pilling & abrasion',
    description: 'Surface wear testing may be relevant for fabrics expected to experience repeated rubbing or regular use.',
    reference: 'Select the method and required performance in line with the garment’s intended use.',
  },
  {
    title: 'Restricted substances',
    description: 'Chemical requirements may be set by the destination market and the individual buyer’s current Restricted Substances List (RSL).',
    reference: 'Confirm the buyer’s current RSL, product scope, test protocol and approved laboratory route.',
  },
] as const;

export const IMPROVEMENT_STEPS = [
  {
    title: 'Identify the deviation',
    description: 'Describe the observed difference clearly and record the affected product, process or order reference.',
  },
  {
    title: 'Compare with the agreed requirement',
    description: 'Check the approved sample, specification, method or buyer instruction that applies to the case.',
  },
  {
    title: 'Investigate the cause',
    description: 'Look for contributing factors in material, method, machine, measurement, handling or communication.',
  },
  {
    title: 'Agree corrective action',
    description: 'Define a practical response with the relevant team and buyer, including ownership where needed.',
  },
  {
    title: 'Verify the result',
    description: 'Where appropriate, review the next relevant output against the agreed requirement and record the learning.',
  },
] as const;
