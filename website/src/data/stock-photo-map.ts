// Editorial imagery only. Source, crop details and replacement steps:
// docs/STOCK-PHOTO-REGISTER.md.
export interface StockPhoto {
  src: string;
  alt: string;
  label: string;
  width: number;
  height: number;
  position: string;
}

const label = 'Illustrative stock photo';

export const stockPhotos = {
  surveillance: {
    src: '/assets/stock/cctv-modern-building-facade.webp',
    alt: 'A white surveillance camera mounted on a warm-toned building façade',
    label,
    width: 1200,
    height: 800,
    position: '75% 49%',
  },
  access: {
    src: '/assets/stock/smart-door-lock-entry.webp',
    alt: 'A hand reaching for an electronic lock on a dark entry door',
    label,
    width: 1440,
    height: 960,
    position: '50% 48%',
  },
  power: {
    src: '/assets/stock/rooftop-solar-array.webp',
    alt: 'Solar panels arranged in a row on a low roof beside tall windows',
    label,
    width: 1280,
    height: 960,
    position: '50% 57%',
  },
  property: {
    src: '/assets/stock/modern-residential-property.webp',
    alt: 'A paved entrance courtyard in front of a modern two-storey house',
    label,
    width: 1440,
    height: 961,
    position: '55% 48%',
  },
  business: {
    src: '/assets/stock/lagos-commercial-building-dusk.webp',
    alt: 'The glass exterior of a Lagos office tower at dusk',
    label,
    width: 854,
    height: 1280,
    position: '50% 46%',
  },
} as const satisfies Record<string, StockPhoto>;

export type StockPhotoKey = keyof typeof stockPhotos;
