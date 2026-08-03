import type { EquatorialCoordinate } from "../types.js";
import { clamp, degreesToRadians, normalizeDegrees, radiansToDegrees } from "./angles.js";

export function angularSeparationDegrees(left: EquatorialCoordinate, right: EquatorialCoordinate): number {
  const ra1 = degreesToRadians(left.rightAscensionDegrees);
  const ra2 = degreesToRadians(right.rightAscensionDegrees);
  const dec1 = degreesToRadians(left.declinationDegrees);
  const dec2 = degreesToRadians(right.declinationDegrees);
  const cosine = Math.sin(dec1) * Math.sin(dec2) + Math.cos(dec1) * Math.cos(dec2) * Math.cos(ra1 - ra2);
  return radiansToDegrees(Math.acos(clamp(cosine, -1, 1)));
}

export function positionAngleDegrees(from: EquatorialCoordinate, to: EquatorialCoordinate): number {
  const ra1 = degreesToRadians(from.rightAscensionDegrees);
  const ra2 = degreesToRadians(to.rightAscensionDegrees);
  const dec1 = degreesToRadians(from.declinationDegrees);
  const dec2 = degreesToRadians(to.declinationDegrees);
  const deltaRa = ra2 - ra1;
  const y = Math.sin(deltaRa) * Math.cos(dec2);
  const x = Math.cos(dec1) * Math.sin(dec2) - Math.sin(dec1) * Math.cos(dec2) * Math.cos(deltaRa);
  return normalizeDegrees(radiansToDegrees(Math.atan2(y, x)));
}

export function airmassFromAltitude(altitudeDegrees: number): number {
  if (!Number.isFinite(altitudeDegrees) || altitudeDegrees <= -5) return Number.POSITIVE_INFINITY;
  if (altitudeDegrees >= 90) return 1;
  const zenithDistance = 90 - altitudeDegrees;
  return 1 / (Math.cos(degreesToRadians(zenithDistance))
    + 0.50572 * (96.07995 - zenithDistance) ** -1.6364);
}

export function formatRightAscension(rightAscensionDegrees: number, precision = 2): string {
  const totalSeconds = ((rightAscensionDegrees % 360 + 360) % 360) / 15 * 3_600;
  const hours = Math.floor(totalSeconds / 3_600);
  const minutes = Math.floor((totalSeconds - hours * 3_600) / 60);
  const seconds = totalSeconds - hours * 3_600 - minutes * 60;
  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${seconds.toFixed(precision).padStart(precision + 3, "0")}s`;
}

export function formatDeclination(declinationDegrees: number, precision = 1): string {
  const sign = declinationDegrees < 0 ? "−" : "+";
  const absolute = Math.abs(declinationDegrees);
  const degrees = Math.floor(absolute);
  const minutes = Math.floor((absolute - degrees) * 60);
  const seconds = (absolute - degrees - minutes / 60) * 3_600;
  return `${sign}${String(degrees).padStart(2, "0")}° ${String(minutes).padStart(2, "0")}′ ${seconds.toFixed(precision).padStart(precision + 3, "0")}″`;
}

function parseSexagesimal(value: string): readonly [number, number, number, number] {
  const normalized = value.trim().replace(/[hHdD°mM′'sS″"]/gu, " ").replace(/:/gu, " ");
  const sign = /^\s*-/u.test(normalized) || /^\s*−/u.test(normalized) ? -1 : 1;
  const parts = normalized.replace(/[+−-]/gu, "").split(/\s+/u).filter(Boolean).map(Number);
  if (parts.length === 0 || parts.some((part) => !Number.isFinite(part))) throw new RangeError(`Invalid sexagesimal angle: ${value}`);
  return [sign, parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

export function parseRightAscension(value: string): number {
  const [sign, hours, minutes, seconds] = parseSexagesimal(value);
  return normalizeDegrees(sign * (hours + minutes / 60 + seconds / 3_600) * 15);
}

export function parseDeclination(value: string): number {
  const [sign, degrees, minutes, seconds] = parseSexagesimal(value);
  const result = sign * (degrees + minutes / 60 + seconds / 3_600);
  if (result < -90 || result > 90) throw new RangeError("Declination must be between -90 and 90 degrees.");
  return result;
}
