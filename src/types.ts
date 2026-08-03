export type AccuracyMode = "fast" | "visual" | "observational" | "precision";

export interface EquatorialCoordinate {
  /** Right ascension in decimal degrees, normalized to [0, 360). */
  readonly rightAscensionDegrees: number;
  /** Declination in decimal degrees, constrained to [-90, 90]. */
  readonly declinationDegrees: number;
}

export interface EclipticCoordinate {
  readonly longitudeDegrees: number;
  readonly latitudeDegrees: number;
}

export interface GalacticCoordinate {
  readonly longitudeDegrees: number;
  readonly latitudeDegrees: number;
}

export interface CatalogStar extends EquatorialCoordinate {
  /** Stable catalog identifier, for example "HIP 32349". */
  readonly id: string;
  readonly name?: string;
  readonly aliases?: readonly string[];
  readonly constellation?: string;
  readonly bayerDesignation?: string;
  readonly flamsteedNumber?: number;
  /** Visual apparent magnitude. Lower values are brighter. */
  readonly magnitude: number;
  /** B−V color index used for approximate display color. */
  readonly colorIndexBv?: number;
  /** Coordinate reference epoch as a Julian year. Defaults to J2000.0. */
  readonly epochJulianYear?: number;
  /** Proper motion μα* = μα cos(δ), in milliarcseconds per Julian year. */
  readonly properMotionRaMasPerYear?: number;
  /** Proper motion in declination, in milliarcseconds per Julian year. */
  readonly properMotionDecMasPerYear?: number;
  /** Trigonometric parallax in milliarcseconds, when known. */
  readonly parallaxMas?: number;
  /** Barycentric radial velocity in km/s, positive when receding. */
  readonly radialVelocityKmPerSecond?: number;
  readonly spectralType?: string;
}

export interface Observer {
  /** Geodetic latitude, positive north. */
  readonly latitudeDegrees: number;
  /** Longitude, positive east of Greenwich. */
  readonly longitudeDegrees: number;
  readonly elevationMeters?: number;
}

export interface Atmosphere {
  readonly pressureHpa?: number;
  readonly temperatureCelsius?: number;
  readonly relativeHumidity?: number;
  readonly wavelengthMicrometers?: number;
}

export interface EarthOrientationParameters {
  /** UT1−UTC in seconds. */
  readonly dut1Seconds?: number;
  /** Polar motion x coordinate in arcseconds. */
  readonly xPolarMotionArcseconds?: number;
  /** Polar motion y coordinate in arcseconds. */
  readonly yPolarMotionArcseconds?: number;
  /** Celestial intermediate pole dX correction in milliarcseconds. */
  readonly dXMas?: number;
  /** Celestial intermediate pole dY correction in milliarcseconds. */
  readonly dYMas?: number;
  /** Excess length of day in milliseconds. */
  readonly lodMilliseconds?: number;
}

export interface TimeScales {
  readonly dateUtc: Date;
  readonly julianDateUtc: number;
  readonly julianDateTai: number;
  readonly julianDateTt: number;
  readonly julianDateUt1: number;
  readonly taiMinusUtcSeconds: number;
  readonly ttMinusUtcSeconds: number;
  readonly dut1Seconds: number;
  readonly julianCenturyTt: number;
}

export interface ObservationOptions {
  readonly date: Date;
  readonly accuracy?: AccuracyMode;
  /** Legacy shortcut for UT1−UTC. Prefer earthOrientation.dut1Seconds. */
  readonly dut1Seconds?: number;
  /** Optional override. Normally derived from the leap-second table. */
  readonly ttMinusUtcSeconds?: number;
  readonly earthOrientation?: EarthOrientationParameters;
  readonly applyProperMotion?: boolean;
  readonly applyPrecession?: boolean;
  readonly applyNutation?: boolean;
  readonly applyAnnualAberration?: boolean;
  readonly applySolarDeflection?: boolean;
  readonly applyTopocentricParallax?: boolean;
  readonly applyPolarMotion?: boolean;
  readonly applyRefraction?: boolean;
  readonly atmosphere?: Atmosphere;
}

export interface ObservationStages {
  readonly icrs: EquatorialCoordinate;
  readonly propagated: EquatorialCoordinate;
  readonly meanOfDate: EquatorialCoordinate;
  readonly apparent: EquatorialCoordinate;
  readonly topocentric: EquatorialCoordinate;
}

export interface ObservedStar {
  readonly source: CatalogStar;
  readonly accuracy: AccuracyMode;
  readonly time: TimeScales;
  readonly stages: ObservationStages;
  /** Compatibility aliases retained from SiriusX 0.2. */
  readonly propagatedCoordinate: EquatorialCoordinate;
  readonly equatorialOfDate: EquatorialCoordinate;
  readonly localSiderealTimeDegrees: number;
  readonly hourAngleDegrees: number;
  readonly geometricAltitudeDegrees: number;
  readonly altitudeDegrees: number;
  readonly azimuthDegrees: number;
  readonly aboveHorizon: boolean;
  readonly distanceParsecs?: number;
  readonly color: string;
  readonly correctionsApplied: readonly string[];
}

export interface SkyOptions extends Omit<ObservationOptions, "date"> {
  readonly catalog: readonly CatalogStar[];
  readonly observer: Observer;
  readonly date?: Date;
  readonly magnitudeLimit?: number;
  readonly horizonLimitDegrees?: number;
}

export interface SkyFrame {
  readonly date: Date;
  readonly observer: Observer;
  readonly localSiderealTimeDegrees: number;
  readonly time: TimeScales;
  readonly stars: readonly ObservedStar[];
}

export interface SkyEngine {
  readonly destroyed: boolean;
  setDate(date: Date): SkyFrame;
  setObserver(observer: Observer): SkyFrame;
  setCatalog(catalog: readonly CatalogStar[]): SkyFrame;
  getFrame(): SkyFrame;
  destroy(): void;
}

export interface HorizontalCoordinate {
  readonly altitudeDegrees: number;
  readonly azimuthDegrees: number;
}

export interface CatalogQuery {
  readonly text?: string;
  readonly magnitudeLimit?: number;
  readonly center?: EquatorialCoordinate;
  readonly radiusDegrees?: number;
  readonly limit?: number;
}

export interface StarCatalog {
  readonly size: number;
  get(identifier: string): CatalogStar | undefined;
  query(query?: CatalogQuery): readonly CatalogStar[];
  all(): readonly CatalogStar[];
}

export interface AsyncStarCatalog {
  get(identifier: string): Promise<CatalogStar | undefined>;
  query(query?: CatalogQuery): Promise<readonly CatalogStar[]>;
}

export interface CatalogValidationIssue {
  readonly index: number;
  readonly id?: string;
  readonly field: string;
  readonly message: string;
}

export interface RiseSetTransitResult {
  readonly date: Date;
  readonly rise?: Date;
  readonly transit?: Date;
  readonly set?: Date;
  readonly maximumAltitudeDegrees: number;
  readonly circumpolar: boolean;
  readonly neverRises: boolean;
}

export interface VisibilityWindow {
  readonly start: Date;
  readonly end: Date;
  readonly maximumAltitudeDegrees: number;
}
