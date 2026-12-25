/* ==========================================================================
 * 主题：科研软件风格的浅色 / 深色两套语义色，3D 场景与 2D 绘图共用
 * ========================================================================== */

const LIGHT = {
  name: 'light',
  bg: '#F5F6F8',
  panel: '#FFFFFF',
  panel2: '#FAFBFC',
  border: '#E3E6EC',
  borderStrong: '#CDD3DD',
  text: '#101828',
  text2: '#475467',
  text3: '#8A94A6',
  accent: '#008977',
  accentSoft: 'rgba(0, 135, 113, 0.10)',
  warn: '#D97706',
  good: '#059669',
  bad: '#DC2626',
  // 3D / 2D 场景
  sceneBg: '#FBFCFD',
  grid: '#E7EAF0',
  gridStrong: '#D3D9E3',
  axis: '#1D2433',
  label: '#5B6577',
  surface: '#008977',
  surfaceAlt: '#63CDBB',
  element: '#F48A26',
  region: '#008977',
  plane: '#3C7DBB',
  plane2: '#8B5CF6',
  line: '#111827',
  line2: '#8B5CF6',
  point: '#DC2626',
  positive: '#008977',
  negative: '#F48A26',
};

const DARK = {
  name: 'dark',
  bg: '#0B0E13',
  panel: '#12161D',
  panel2: '#161B23',
  border: '#232A35',
  borderStrong: '#333C4B',
  text: '#E7EAF0',
  text2: '#A7B0C0',
  text3: '#6C7789',
  accent: '#39CEB7',
  accentSoft: 'rgba(63, 215, 184, 0.16)',
  warn: '#F5A524',
  good: '#34D399',
  bad: '#F87171',
  sceneBg: '#0E1218',
  grid: '#1C232E',
  gridStrong: '#2A3341',
  axis: '#C9D1DE',
  label: '#8C97A9',
  surface: '#39CEB7',
  surfaceAlt: '#65D8C5',
  element: '#F5A524',
  region: '#39CEB7',
  plane: '#86B7F4',
  plane2: '#A78BFA',
  line: '#E7EAF0',
  line2: '#A78BFA',
  point: '#F87171',
  positive: '#39CEB7',
  negative: '#F5A524',
};

let current = LIGHT;
const listeners = new Set();

export function getPalette() {
  return current;
}

export function setTheme(name) {
  current = name === 'dark' ? DARK : LIGHT;
  document.documentElement.setAttribute('data-theme', current.name);
  try {
    localStorage.setItem('calculus-lab-theme', current.name);
  } catch { /* 忽略 */ }
  listeners.forEach((fn) => fn(current));
}

export function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('calculus-lab-theme'); } catch { /* 忽略 */ }
  current = saved === 'dark' ? DARK : LIGHT;
  document.documentElement.setAttribute('data-theme', current.name);
  return current;
}

export function onThemeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 十六进制颜色 → {r,g,b}（0-1） */
export function hexToRgb(hex) {
  const s = hex.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

export function withAlpha(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;
}
