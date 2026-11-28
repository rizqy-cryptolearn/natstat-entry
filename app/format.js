// Number, date and unit formatting. All output is English with a full stop as the decimal mark, the house style of
// BPS's own English releases. Rupiah magnitudes carry a worded scale so the toggle can switch between them.

const dec = (digits) => new Intl.NumberFormat('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });

// Rupiah magnitudes. The word scale follows the toggle: short (million, billion, trillion) or myr (juta, miliar,
// triliun, the terms BPS uses).
export function rupiah(value, scale = 'short') {
  const words = scale === 'myr' ? ['juta', 'miliar', 'triliun'] : ['million', 'billion', 'trillion'];
  if (value >= 1e12) return `Rp${dec(2).format(value / 1e12)} ${words[2]}`;
  if (value >= 1e9) return `Rp${dec(1).format(value / 1e9)} ${words[1]}`;
  if (value >= 1e6) return `Rp${dec(1).format(value / 1e6)} ${words[0]}`;
  return `Rp${dec(0).format(value)}`;
}

// People, with a unit suffix.
export function people(value, unit = '') {
  if (value >= 1e6) return `${dec(2).format(value / 1e6)} million${unit ? ` ${unit}` : ''}`;
  if (value >= 1e3) return `${dec(0).format(value / 1e3)} thousand${unit ? ` ${unit}` : ''}`;
  return `${dec(0).format(value)}${unit ? ` ${unit}` : ''}`;
}

export function count(value) {
  return dec(0).format(value);
}

export function pct(value, digits = 2) {
  return `${dec(digits).format(value)}%`;
}

// Signed change, for deltas on the dashboard.
export function up(value, digits = 2) {
  const sign = value > 0 ? '+' : value < 0 ? '\u2212' : '\u00b1';
  return `${sign}${dec(digits).format(Math.abs(value))}`;
}

// Axis label for a percentage or a plain index: no thousands separator (a year reads 2020, not 2,020).
// One decimal, so a series spanning less than a tenth (the Gini) needs its own axis in views.js.
export function tick(value) {
  return String(Math.round(value * 10) / 10);
}
