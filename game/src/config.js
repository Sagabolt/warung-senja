// Warung Senja — a night-market point-and-click mystery.
// Every tuning number and colour in one place. The scene is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

export const PLAYER = { speed: 260, width: 56, height: 150 };

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

export const PALETTE = {
  skyTop: '#1b1035',
  skyMid: '#4b2358',
  skyLow: '#c65a3c',
  horizon: '#f2a65a',
  ground: '#3a2a22',
  groundLight: '#5a4030',
  gold: '#f2c94c',
  goldDim: '#b98a2e',
  lantern: '#ffb347',
  teal: '#3fb8a6',
  text: '#fff7e8',
  muted: '#d8c3a5',
  panel: 'rgba(24, 12, 32, 0.88)',
  panelBorder: '#f2c94c',
  danger: '#e5534b',
};

/** Where the best result is kept between visits (this browser only). */
export const BEST_KEY = 'warung-senja.best';

/** Par time (seconds) for a 3-star finish; hints used lower the star count. */
export const STAR_TIME = 360;
export const MAX_HINTS = 3;
