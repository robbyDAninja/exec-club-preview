// Inline SVG icons. All decorative (aria-hidden); the text next to them carries the meaning.
const svg = (body, view = '0 0 24 24') =>
  `<svg viewBox="${view}" aria-hidden="true" focusable="false">${body}</svg>`;
const stroke = (d) => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`);

export const icon = {
  arrow: stroke('M5 12h13M13 6l6 6-6 6'),
  prev: stroke('M15 6l-6 6 6 6'),
  next: stroke('M9 6l6 6-6 6'),
  pause: svg('<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/>'),
  pin: stroke('M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'),
  menu: stroke('M4 7h16M4 12h16M4 17h16'),
  share: stroke('M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'),
  external: stroke('M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'),
  info: stroke('M12 8h.01M11 12h1v5h1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'),
  facebook: svg('<path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.1L14.2 2C11 2 10.3 4.4 10.3 6v2.5H8v3.9h2.3V22H14v-9.6h2.8l.4-3.9H14z"/>'),
  linkedin: svg('<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4z"/>'),
};

// Hand-drawn arrow used next to handwritten notes (gold, for the dark home hero).
export const penArrow = `<svg viewBox="0 0 60 50" aria-hidden="true" focusable="false"><path d="M54 4 C 40 10, 22 18, 12 40 M12 40 L 6 28 M12 40 L 24 34" fill="none" stroke="#c5aa73" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Sunrise over the water: an abstract St. Lucie River morning (7:45 AM, Wednesday).
// Drawn for the navy hero: champagne-gold sun, ivory horizon and water lines.
export const sunrise = `<svg class="sunrise" viewBox="0 0 460 300" aria-hidden="true" focusable="false">
  <defs><clipPath id="sky"><rect x="0" y="0" width="460" height="178"/></clipPath></defs>
  <g clip-path="url(#sky)">
    <circle cx="232" cy="182" r="112" fill="#c5aa73" fill-opacity=".12"/>
    <circle cx="232" cy="182" r="80" fill="#c5aa73"/>
  </g>
  <g fill="none" stroke-linecap="round">
    <path d="M70 70 q8-7 16 0 q8-7 16 0" stroke="#f7f5ef" stroke-width="3" stroke-opacity=".8"/>
    <path d="M330 52 q6-5 12 0 q6-5 12 0" stroke="#f7f5ef" stroke-width="2.5" stroke-opacity=".8"/>
    <path d="M10 180 H450" stroke="#f7f5ef" stroke-width="2.5" stroke-opacity=".85"/>
    <path d="M40 204 C 90 192, 140 216, 190 204 S 290 192, 340 204 S 420 214, 440 206" stroke="#f7f5ef" stroke-width="2.5" stroke-opacity=".55"/>
    <path d="M80 228 C 125 218, 170 238, 215 228 S 305 218, 350 228" stroke="#f7f5ef" stroke-width="2.5" stroke-opacity=".35"/>
    <path d="M130 250 C 165 242, 200 258, 235 250 S 295 242, 320 250" stroke="#f7f5ef" stroke-width="2.5" stroke-opacity=".2"/>
    <path d="M200 196 h60 M212 214 h36 M222 232 h16" stroke="#c5aa73" stroke-width="4" stroke-opacity=".9"/>
  </g>
</svg>`;
