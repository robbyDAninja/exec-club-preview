// Inline SVG icons. All decorative (aria-hidden); the text next to them carries the meaning.
const svg = (body, view = '0 0 24 24') =>
  `<svg viewBox="${view}" aria-hidden="true" focusable="false">${body}</svg>`;
const stroke = (d) => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`);

// Roosevelt Bridge, Stuart: the US-1 crossing of the St. Lucie, as a long gentle arch.
// Shape only, drawn to match the public profile (a low crest over the channel, short piers
// at the shores and taller ones in the middle). Not traced from a photograph.
const bridgeDeck =
  'M 0 84 24 83.8 48 83.2 72 82.2 96 80.9 120 79.2 144 77.2 168 74.9 192 72.4 216 69.6 240 66.7 264 63.7 288 60.6 312 57.4 336 54.3 360 51.3 384 48.4 408 45.6 432 43.1 456 40.8 480 38.8 504 37.1 528 35.8 552 34.8 576 34.2 600 34 624 34.2 648 34.8 672 35.8 696 37.1 720 38.8 744 40.8 768 43.1 792 45.6 816 48.4 840 51.3 864 54.3 888 57.4 912 60.6 936 63.7 960 66.7 984 69.6 1008 72.4 1032 74.9 1056 77.2 1080 79.2 1104 80.9 1128 82.2 1152 83.2 1176 83.8 1200 84 L 1200 92 1176 91.8 1152 91.2 1128 90.2 1104 88.9 1080 87.2 1056 85.2 1032 82.9 1008 80.4 984 77.6 960 74.7 936 71.7 912 68.6 888 65.4 864 62.3 840 59.3 816 56.4 792 53.6 768 51.1 744 48.8 720 46.8 696 45.1 672 43.8 648 42.8 624 42.2 600 42 576 42.2 552 42.8 528 43.8 504 45.1 480 46.8 456 48.8 432 51.1 408 53.6 384 56.4 360 59.3 336 62.3 312 65.4 288 68.6 264 71.7 240 74.7 216 77.6 192 80.4 168 82.9 144 85.2 120 87.2 96 88.9 72 90.2 48 91.2 24 91.8 0 92 Z';
const bridgeLine =
  'M 0 84 24 83.8 48 83.2 72 82.2 96 80.9 120 79.2 144 77.2 168 74.9 192 72.4 216 69.6 240 66.7 264 63.7 288 60.6 312 57.4 336 54.3 360 51.3 384 48.4 408 45.6 432 43.1 456 40.8 480 38.8 504 37.1 528 35.8 552 34.8 576 34.2 600 34 624 34.2 648 34.8 672 35.8 696 37.1 720 38.8 744 40.8 768 43.1 792 45.6 816 48.4 840 51.3 864 54.3 888 57.4 912 60.6 936 63.7 960 66.7 984 69.6 1008 72.4 1032 74.9 1056 77.2 1080 79.2 1104 80.9 1128 82.2 1152 83.2 1176 83.8 1200 84';
const bridgePiers = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100]
  .map((x) => {
    const y = 84 - 50 * (0.5 * (1 + Math.cos(2 * Math.PI * (x / 1200 - 0.5)))) + 8;
    return `<line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="100"/>`;
  })
  .join('');

export const rooseveltBridge = `<svg class="hero-bridge" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <g class="piers">${bridgePiers}</g>
  <path class="deck" d="${bridgeDeck}"/>
  <path class="rail" d="${bridgeLine}"/>
</svg>`;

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
