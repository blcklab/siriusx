const FULL_CIRCLE = 360;

export function degreesToRadians(degrees: number): number {
  return degrees * Math.PI / 180;
}

export function radiansToDegrees(radians: number): number {
  return radians * 180 / Math.PI;
}

export function hoursToDegrees(hours: number): number {
  return hours * 15;
}

export function degreesToHours(degrees: number): number {
  return degrees / 15;
}

export function normalizeDegrees(degrees: number): number {
  const value = degrees % FULL_CIRCLE;
  return value < 0 ? value + FULL_CIRCLE : value;
}

export function normalizeSignedDegrees(degrees: number): number {
  const value = normalizeDegrees(degrees);
  return value >= 180 ? value - FULL_CIRCLE : value;
}

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
