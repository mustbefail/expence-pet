const NBSP = ' ';
const MINUS = '−';

export function formatUAH(value: number, opts?: { short?: boolean }): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? MINUS : '';

  let formatted: string;
  if (opts?.short && abs >= 1_000_000) {
    const millions = abs / 1_000_000;
    const decimals = millions % 1 === 0 ? 0 : 1;
    formatted = `${millions.toFixed(decimals)}${NBSP}млн`;
  } else if (opts?.short && abs >= 1_000) {
    const thousands = abs / 1_000;
    const decimals = thousands % 1 === 0 ? 0 : 1;
    formatted = `${thousands.toFixed(decimals)}${NBSP}тис`;
  } else {
    formatted = abs
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
      .replace('.', ',');
  }

  return `${sign}${formatted}${NBSP}₴`;
}

export function formatUAHShort(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? MINUS : '';

  let formatted: string;
  if (abs >= 1_000_000) {
    const millions = abs / 1_000_000;
    formatted = `${millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1)}${NBSP}млн`;
  } else if (abs >= 1_000) {
    const thousands = abs / 1_000;
    formatted = `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}${NBSP}тис`;
  } else {
    formatted = abs
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
      .replace('.', ',');
  }

  return `${sign}${formatted}`;
}
