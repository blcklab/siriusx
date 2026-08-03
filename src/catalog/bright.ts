import type { CatalogStar } from "../types.js";

/**
 * Compact real-star catalog for demos and naked-eye sky maps.
 * Coordinates are ICRS J2000; proper motions are μα*cos(δ), μδ in mas/year.
 * Data are based on Hipparcos astrometry as exposed by CDS/SIMBAD.
 */
export const BRIGHT_STAR_CATALOG: readonly CatalogStar[] = Object.freeze([
  { id: "HIP 32349", name: "Sirius", constellation: "CMa", rightAscensionDegrees: 101.28715533, declinationDegrees: -16.71611586, magnitude: -1.46, colorIndexBv: 0.00, epochJulianYear: 2000, properMotionRaMasPerYear: -546.01, properMotionDecMasPerYear: -1223.07, parallaxMas: 379.21, spectralType: "A0mA1Va" },
  { id: "HIP 30438", name: "Canopus", constellation: "Car", rightAscensionDegrees: 95.98787778, declinationDegrees: -52.69566167, magnitude: -0.74, colorIndexBv: 0.15, epochJulianYear: 2000, properMotionRaMasPerYear: 19.93, properMotionDecMasPerYear: 23.24, parallaxMas: 10.55, spectralType: "A9II" },
  { id: "HIP 71683", name: "Rigil Kentaurus", constellation: "Cen", rightAscensionDegrees: 219.90205833, declinationDegrees: -60.83399250, magnitude: -0.27, colorIndexBv: 0.71, epochJulianYear: 2000, properMotionRaMasPerYear: -3679.25, properMotionDecMasPerYear: 473.67, parallaxMas: 747.17, spectralType: "G2V" },
  { id: "HIP 69673", name: "Arcturus", constellation: "Boo", rightAscensionDegrees: 213.91530020, declinationDegrees: 19.18240920, magnitude: -0.05, colorIndexBv: 1.23, epochJulianYear: 2000, properMotionRaMasPerYear: -1093.39, properMotionDecMasPerYear: -1999.85, parallaxMas: 88.83, spectralType: "K1.5III" },
  { id: "HIP 91262", name: "Vega", constellation: "Lyr", rightAscensionDegrees: 279.23473479, declinationDegrees: 38.78368896, magnitude: 0.03, colorIndexBv: 0.00, epochJulianYear: 2000, properMotionRaMasPerYear: 200.94, properMotionDecMasPerYear: 286.23, parallaxMas: 130.23, spectralType: "A0V" },
  { id: "HIP 24608", name: "Capella", constellation: "Aur", rightAscensionDegrees: 79.17232794, declinationDegrees: 45.99799147, magnitude: 0.08, colorIndexBv: 0.80, epochJulianYear: 2000, properMotionRaMasPerYear: 75.52, properMotionDecMasPerYear: -427.11, parallaxMas: 76.20, spectralType: "G3III" },
  { id: "HIP 24436", name: "Rigel", constellation: "Ori", rightAscensionDegrees: 78.63446707, declinationDegrees: -8.20163837, magnitude: 0.13, colorIndexBv: -0.03, epochJulianYear: 2000, properMotionRaMasPerYear: 1.87, properMotionDecMasPerYear: -0.56, parallaxMas: 3.78, spectralType: "B8Ia" },
  { id: "HIP 37279", name: "Procyon", constellation: "CMi", rightAscensionDegrees: 114.82549350, declinationDegrees: 5.22499307, magnitude: 0.34, colorIndexBv: 0.42, epochJulianYear: 2000, properMotionRaMasPerYear: -716.57, properMotionDecMasPerYear: -1034.58, parallaxMas: 284.56, spectralType: "F5IV-V" },
  { id: "HIP 27989", name: "Betelgeuse", constellation: "Ori", rightAscensionDegrees: 88.79293899, declinationDegrees: 7.40706400, magnitude: 0.42, colorIndexBv: 1.85, epochJulianYear: 2000, properMotionRaMasPerYear: 27.54, properMotionDecMasPerYear: 10.86, parallaxMas: 6.55, spectralType: "M1-M2Ia-Iab" },
  { id: "HIP 7588", name: "Achernar", constellation: "Eri", rightAscensionDegrees: 24.42852283, declinationDegrees: -57.23675228, magnitude: 0.46, colorIndexBv: -0.16, epochJulianYear: 2000, properMotionRaMasPerYear: 88.02, properMotionDecMasPerYear: -40.08, parallaxMas: 23.39, spectralType: "B6Vep" },
  { id: "HIP 68702", name: "Hadar", constellation: "Cen", rightAscensionDegrees: 210.95585500, declinationDegrees: -60.37303900, magnitude: 0.61, colorIndexBv: -0.23, epochJulianYear: 2000, properMotionRaMasPerYear: -33.27, properMotionDecMasPerYear: -23.16, parallaxMas: 8.32, spectralType: "B1III" },
  { id: "HIP 97649", name: "Altair", constellation: "Aql", rightAscensionDegrees: 297.69582730, declinationDegrees: 8.86832120, magnitude: 0.76, colorIndexBv: 0.22, epochJulianYear: 2000, properMotionRaMasPerYear: 536.82, properMotionDecMasPerYear: 385.29, parallaxMas: 194.95, spectralType: "A7V" },
  { id: "HIP 60718", name: "Acrux", constellation: "Cru", rightAscensionDegrees: 186.64956300, declinationDegrees: -63.09909200, magnitude: 0.76, colorIndexBv: -0.24, epochJulianYear: 2000, properMotionRaMasPerYear: -35.83, properMotionDecMasPerYear: -14.86, parallaxMas: 10.17, spectralType: "B0.5IV" },
  { id: "HIP 21421", name: "Aldebaran", constellation: "Tau", rightAscensionDegrees: 68.98016279, declinationDegrees: 16.50930235, magnitude: 0.86, colorIndexBv: 1.54, epochJulianYear: 2000, properMotionRaMasPerYear: 62.78, properMotionDecMasPerYear: -189.36, parallaxMas: 48.94, spectralType: "K5III" },
  { id: "HIP 80763", name: "Antares", constellation: "Sco", rightAscensionDegrees: 247.35191570, declinationDegrees: -26.43200200, magnitude: 0.91, colorIndexBv: 1.83, epochJulianYear: 2000, properMotionRaMasPerYear: -10.16, properMotionDecMasPerYear: -23.21, parallaxMas: 5.89, spectralType: "M1.5Iab-Ib" },
  { id: "HIP 65474", name: "Spica", constellation: "Vir", rightAscensionDegrees: 201.29824740, declinationDegrees: -11.16131950, magnitude: 0.97, colorIndexBv: -0.23, epochJulianYear: 2000, properMotionRaMasPerYear: -42.35, properMotionDecMasPerYear: -30.67, parallaxMas: 13.06, spectralType: "B1V" },
  { id: "HIP 37826", name: "Pollux", constellation: "Gem", rightAscensionDegrees: 116.32895700, declinationDegrees: 28.02618300, magnitude: 1.14, colorIndexBv: 1.00, epochJulianYear: 2000, properMotionRaMasPerYear: -625.69, properMotionDecMasPerYear: -45.95, parallaxMas: 96.54, spectralType: "K0III" },
  { id: "HIP 113368", name: "Fomalhaut", constellation: "PsA", rightAscensionDegrees: 344.41275000, declinationDegrees: -29.62223600, magnitude: 1.16, colorIndexBv: 0.09, epochJulianYear: 2000, properMotionRaMasPerYear: 329.95, properMotionDecMasPerYear: -164.67, parallaxMas: 129.81, spectralType: "A4V" },
  { id: "HIP 102098", name: "Deneb", constellation: "Cyg", rightAscensionDegrees: 310.35797980, declinationDegrees: 45.28033890, magnitude: 1.25, colorIndexBv: 0.09, epochJulianYear: 2000, properMotionRaMasPerYear: 1.56, properMotionDecMasPerYear: 1.55, parallaxMas: 2.31, spectralType: "A2Ia" },
  { id: "HIP 49669", name: "Regulus", constellation: "Leo", rightAscensionDegrees: 152.09296200, declinationDegrees: 11.96720900, magnitude: 1.35, colorIndexBv: -0.11, epochJulianYear: 2000, properMotionRaMasPerYear: -248.73, properMotionDecMasPerYear: 5.59, parallaxMas: 41.13, spectralType: "B8IVn" },
  { id: "HIP 25336", name: "Bellatrix", constellation: "Ori", rightAscensionDegrees: 81.28276300, declinationDegrees: 6.34970300, magnitude: 1.64, colorIndexBv: -0.21, epochJulianYear: 2000, properMotionRaMasPerYear: -8.75, properMotionDecMasPerYear: -13.28, parallaxMas: 12.92, spectralType: "B2III" },
  { id: "HIP 11767", name: "Polaris", constellation: "UMi", rightAscensionDegrees: 37.95456067, declinationDegrees: 89.26410897, magnitude: 1.98, colorIndexBv: 0.60, epochJulianYear: 2000, properMotionRaMasPerYear: 44.22, properMotionDecMasPerYear: -11.74, parallaxMas: 7.54, spectralType: "F7Ib" },
] satisfies readonly CatalogStar[]);

export function findBrightStar(identifier: string): CatalogStar | undefined {
  const normalized = identifier.trim().toLocaleLowerCase();
  return BRIGHT_STAR_CATALOG.find((star) =>
    star.id.toLocaleLowerCase() === normalized
      || star.name?.toLocaleLowerCase() === normalized,
  );
}
