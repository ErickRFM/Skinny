export function ema(values: number[], period: number) {
  if (!values.length) return 0;
  const k = 2 / (period + 1);
  return values.reduce((prev, value, index) => (index === 0 ? value : value * k + prev * (1 - k)), values[0]);
}

export function rsi(values: number[], period = 14) {
  if (values.length <= period) return 50;
  const slice = values.slice(-period - 1);
  let gains = 0;
  let losses = 0;
  for (let index = 1; index < slice.length; index++) {
    const diff = slice[index] - slice[index - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  if (losses === 0) return 100;
  const rs = gains / losses;
  return 100 - 100 / (1 + rs);
}

export function volatility(values: number[]) {
  if (values.length < 3) return 0;
  const returns = values.slice(1).map((value, index) => (value - values[index]) / values[index]);
  const avg = returns.reduce((sum, value) => sum + value, 0) / returns.length;
  const variance = returns.reduce((sum, value) => sum + (value - avg) ** 2, 0) / returns.length;
  return Math.sqrt(variance);
}

export function macd(values: number[]) {
  return ema(values, 12) - ema(values, 26);
}
