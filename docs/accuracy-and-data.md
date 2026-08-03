# Accuracy, validation, and data provenance

Scientific model boundaries, measured Sun and Moon audit results, and the provenance requirements for astronomy data used with SiriusX.

## Reference-tested components

Automated fixtures validate:

- Julian Date at J2000.0
- IAU 2000 Earth Rotation Angle against a SOFA reference value
- IAU 2006 Greenwich Mean Sidereal Time against a SOFA reference value
- IAU 2006 frame-bias and mean-precession matrix against a SOFA reference matrix
- topocentric Sun and Moon positions against frozen Swiss Ephemeris/Moshier fixtures
- corrected lunar distance and illuminated fraction
- Moon center and upper-limb rise/set events

## Solar System audit

A development-only comparison covered 140 instants from 2000 through 2050 and five observer sites, producing 700 observer cases. Swiss Ephemeris using the Moshier model was used as the external numerical reference; it is not a runtime dependency.

The corrections promoted into SiriusX 1.0.0 produced:

- Sun observer-position mean angular error: approximately `0.0063°`
- Moon observer-position mean angular error: approximately `0.0431°`
- Moon geometric-position mean angular error: approximately `0.0424°`
- Moon altitude mean absolute error: approximately `0.0253°`
- Moon distance mean relative error: approximately `0.0616%`
- Moon illuminated-fraction mean absolute error: approximately `0.00194`
- Moon center rise/set mean timing error: approximately `15–16 seconds`
- Moon upper-limb rise/set mean timing error: approximately `14–15 seconds`

These are empirical results over the stated test grid, not universal maximum-error guarantees.

## Compact components

The following models remain intentionally compact and must be treated as approximate:

- dominant-term nutation
- first-order annual aberration
- approximate solar gravitational deflection
- Bennett atmospheric refraction
- compact corrected lunar series
- JPL approximate-element planetary ephemerides
- two-body elliptical minor-body propagation

## Suitable uses

- real-sky visualization
- web planetariums
- astronomy education
- object-finding interfaces
- general observation planning
- catalog browsing and coordinate utilities

## Unsuitable as sole authority

- spacecraft navigation
- professional astrometric reduction
- certified telescope pointing
- eclipse or occultation prediction
- legal or safety-critical navigation
- any workflow requiring an established sub-arcsecond error budget

This audit was performed before deciding whether SiriusX should delegate Sun and Moon calculations to the existing Helios and Luna packages.

## Decision

SiriusX remains the astronomical source of truth.

- The SiriusX Sun model was substantially more accurate than the Helios compact solar model over the test grid.
- The pre-correction SiriusX Moon had better geocentric coordinates than Luna but lacked full topocentric observer parallax.
- Luna applied an altitude-only lunar parallax approximation and included useful distance perturbation terms.
- SiriusX 1.0.0 incorporates the stronger ideas directly: full vector topocentric parallax, corrected lunar distance, distance-aware phase geometry, and explicit rise/set event definitions.

Helios and Luna can later become specialized convenience packages powered by SiriusX without creating runtime dependencies in SiriusX.

## Test grid

- Years: 2000, 2010, 2020, 2026, 2030, 2040, 2050
- Five months per year
- Four UTC times per selected date
- Observer sites: Manila, Greenwich, New York, Sydney, Tromsø
- 140 instants and 700 observer-position cases

## Before and after

| Metric | SiriusX rc.1 | SiriusX rc.2 |
|---|---:|---:|
| Moon apparent sky-position mean error | 0.7811° | 0.0431° |
| Moon geometric sky-position mean error | 0.7761° | 0.0424° |
| Moon altitude mean absolute error | 0.7801° | 0.0253° |
| Moon distance mean relative error | 0.769% | 0.0616% |
| Moon illuminated-fraction mean absolute error | 0.00200 | 0.00194 |

The largest improvement comes from replacing geocentric-to-horizontal conversion with full observer-vector subtraction.

## Event audit

Across multiple years, seasons, and the same five locations:

- center moonrise mean error: about 0.247 minutes
- center moonset mean error: about 0.264 minutes
- upper-limb moonrise mean error: about 0.235 minutes
- upper-limb moonset mean error: about 0.252 minutes

The event API now documents whether the crossing refers to the disc center or upper limb and whether standard horizon refraction is included.

## Stable-release boundary

SiriusX 1.0.0 freezes the documented public API and is production-ready for its stated visual, educational, catalog, and observation-planning uses. The audit does not turn SiriusX into an occultation, eclipse, spacecraft-navigation, or certified sub-arcsecond ephemeris. Future releases may add broader JPL Horizons comparison campaigns without changing this accuracy claim.

## Bright-star catalog

The compact bundled bright-star data use Hipparcos identifiers, ICRS J2000 coordinates, visual magnitudes, B−V color indices, parallaxes, and proper motions cross-referenced through CDS/SIMBAD and the Hipparcos new reduction (VizieR I/311).

The dataset is intentionally small and is not synchronized at runtime. Large applications should transform an authoritative catalog into `CatalogStar` records and retain source, epoch, units, and revision metadata outside SiriusX.

## Stellar astrometry

- IAU Standards of Fundamental Astronomy (SOFA): Earth Rotation Angle, IAU 2006 GMST, precession conventions, and astrometry pipeline references.
- IERS Conventions and bulletins: UT1−UTC, polar motion, leap seconds, and Earth-orientation definitions.
- SOFA-derived coefficient obligations are recorded in `SOFA-NOTICE.md`.

## Solar System

Planetary positions use the approximate Keplerian elements published by JPL Solar System Dynamics for 1800–2050. The formulas are useful for visualization and planning but are not a replacement for JPL Horizons, Development Ephemerides, or SPICE when high precision is required.

The compact lunar series is explicitly lower precision and is not suitable for eclipse, occultation, or spacecraft calculations.

## Constellations

The package includes all 88 IAU constellation identities. Official boundaries are external data. The parser accepts polygon-form boundary records, allowing applications to use and acknowledge a chosen IAU/CDS dataset revision without adding it to every SiriusX installation.
