// One authored icon set: 20px grid, 1.6 stroke, square caps, no fills.
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({
  width: 20,
  height: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'square' as const,
  'aria-hidden': true,
  ...p,
});

export const Arrow = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 10h13M11 5l5 5-5 5" />
  </svg>
);
export const Back = (p: P) => (
  <svg {...base(p)}>
    <path d="M17 10H4M9 5l-5 5 5 5" />
  </svg>
);
export const Copy = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 7h9v10H7zM4 13V3h9" />
  </svg>
);
export const Download = (p: P) => (
  <svg {...base(p)}>
    <path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M3 17h14" />
  </svg>
);
export const Upload = (p: P) => (
  <svg {...base(p)}>
    <path d="M10 13V3M5.5 7.5 10 3l4.5 4.5M3 17h14" />
  </svg>
);
export const Print = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 8V3h10v5M5 14H3V8h14v6h-2M6 12h8v5H6z" />
  </svg>
);
export const Share = (p: P) => (
  <svg {...base(p)}>
    <path d="M8 12l7-7M10 4h5v5M15 13v4H3V5h4" />
  </svg>
);
export const Check = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 10.5 8 14.5 16 5.5" />
  </svg>
);
export const Plus = (p: P) => (
  <svg {...base(p)}>
    <path d="M10 4v12M4 10h12" />
  </svg>
);
export const Close = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 5l10 10M15 5 5 15" />
  </svg>
);
export const Lock = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 9h10v8H5zM7 9V6.5a3 3 0 0 1 6 0V9" />
  </svg>
);

/** The Plumbline mark: a datum, a line and a bob. */
export const Mark = (p: P) => (
  <svg width={22} height={26} viewBox="0 0 22 26" aria-hidden {...p}>
    <path d="M2 2h18" stroke="currentColor" strokeWidth="2" />
    <path d="M11 2v12" stroke="#2340ff" strokeWidth="1.6" />
    <path d="M6.5 14h9l1 5L11 25l-5.5-6z" fill="#a8823a" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);
