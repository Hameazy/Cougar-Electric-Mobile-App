// Common electrical jobs and parts the technician can add with one tap.
// These are sample flat rates for the class project. Cougar Electric
// should replace them with their real price list before launch.

export type PriceBookEntry = { label: string; unitPrice: number };

export const ESTIMATE_PRESETS: PriceBookEntry[] = [
  { label: 'Diagnostic fee', unitPrice: 89 },
  { label: 'Outlet replacement', unitPrice: 189 },
  { label: 'GFCI outlet install', unitPrice: 225 },
  { label: 'Light switch replacement', unitPrice: 145 },
  { label: 'Light fixture install', unitPrice: 165 },
  { label: 'Breaker replacement', unitPrice: 260 },
  { label: 'Ceiling fan install', unitPrice: 249 },
  { label: 'Panel inspection', unitPrice: 149 },
];

export const MATERIAL_PRESETS: PriceBookEntry[] = [
  { label: '15A duplex outlet', unitPrice: 3.5 },
  { label: '20A GFCI outlet', unitPrice: 24 },
  { label: '20A breaker', unitPrice: 18 },
  { label: '12/2 Romex (per ft)', unitPrice: 1.1 },
  { label: 'Wire nuts (pack)', unitPrice: 6 },
  { label: 'Cover plate', unitPrice: 2.5 },
];
