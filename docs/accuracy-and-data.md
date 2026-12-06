# Accuracy and data sources

SiriusX is designed for sky maps, education, catalog exploration, and general observation planning. Its compact models give approximate results. Use dedicated reference tools for eclipse and occultation predictions, spacecraft navigation, or work that requires certified sub-arcsecond accuracy.

| Area | Model or data source |
|---|---|
| Earth rotation and precession | IAU 2000 Earth Rotation Angle, IAU 2006 sidereal time and mean precession, checked against SOFA reference values |
| Stellar positions | Compact nutation, first-order annual aberration, approximate solar deflection, and Bennett refraction |
| Bright stars | ICRS J2000 coordinates and astrometric data cross-referenced through CDS/SIMBAD and the Hipparcos new reduction (VizieR I/311) |
| Sun and Moon | Compact models with observer parallax, checked against Swiss Ephemeris/Moshier fixtures |
| Planets | JPL approximate Keplerian elements for 1800–2050 |
| Minor bodies | Two-body elliptical orbits from elements you supply |
| Constellations | 88 IAU identities, with boundary data supplied separately |

The `precision` [accuracy mode](astronomy-core.md#accuracy-modes) enables the fullest built-in stellar corrections. Its output still uses the compact models above. For high-precision comparisons, use SOFA for astrometry, current IERS data for Earth orientation, and JPL Horizons, Development Ephemerides, or SPICE for ephemerides.

Keep the source, epoch, units, revision, and license with any catalog or boundary dataset you import. Supply Earth-orientation data from your application when you need it.

See the [IAU SOFA notice](../SOFA-NOTICE.md) for attribution.
