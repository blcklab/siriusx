# Contributing

Contributions must preserve SiriusX's zero-runtime-dependency, renderer-independent architecture and documented scientific boundaries.

## Development

```bash
npm ci
npm run check
npm run benchmark
npm pack
```

## Requirements

- Add or update tests for every behavioral change.
- Keep root and core imports DOM-free and SSR-safe.
- Do not introduce runtime dependencies without an explicit architecture decision.
- Document the source, units, epoch, validity range, and expected error of new astronomical models or datasets.
- Validate public API changes through ESM, CommonJS, and TypeScript consumer fixtures.
- Keep optional renderers and framework adapters isolated behind subpath exports.
- Do not weaken accuracy language, size budgets, or validation checks to make a change pass.

## Changes

Use focused commits and update `CHANGELOG.md` for user-visible behavior. Breaking public API changes require a major or prerelease version change.
