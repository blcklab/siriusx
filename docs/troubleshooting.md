# Troubleshooting

| What you see | What to check |
|---|---|
| The Canvas is blank | Give the host a visible width and height. Check the date, observer, and magnitude limit. Canvas shows stars above the horizon. |
| A particular star is missing | Verify its name or ID and run `validateCatalogStar()`. Try viewing a core frame with `horizonLimitDegrees: -90` to isolate horizon filtering. |
| Rise or set is missing | The object may stay above or below the threshold. Check the result flags and increase `samples` for objects that barely cross the horizon. |
| Event times are off by several hours | Daily events start at midnight UTC. Format the returned dates in your observing timezone. |
| RA looks 15 times too small | Use `hoursToDegrees()` to convert hours or `parseRightAscension()` for sexagesimal input. Catalog RA uses degrees. |
| Azimuth looks reversed | Azimuth increases from true north toward east. East is `90°` and west is `270°`. |
| Altitude differs from another service | Compare geometric altitude first. Match the observer, time, and atmospheric inputs before comparing refracted values. |
| Planet positions drift far from the reference | The approximate JPL planet model covers 1800–2050. Check the date and whether you're comparing Earth-centered or observer-centered coordinates. |
| Packed records lost fields | Use JSON or keep metadata separately if you need aliases, designations, constellation, epoch, or spectral type. |
| A React map keeps recreating itself | Keep the `options` object stable with `useMemo()`. |
| Node.js reports a missing document | Use the core, SVG, or WebGL entry in Node.js. Create Canvas maps in the browser. |

See [model limits](accuracy-and-data.md) when comparing results with a reference ephemeris.
