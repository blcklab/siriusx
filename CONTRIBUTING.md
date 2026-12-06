# Contributing

Use Node.js 20 or later. Install dependencies and run the same checks as CI.

```bash
npm ci
npm run check
```

- Add or update tests when behavior changes. For user-visible changes, update the guide and [changelog](CHANGELOG.md).
- Keep root and core imports usable in Node.js. Keep renderers and framework adapters behind their own package imports.
- SiriusX ships without runtime dependencies. Discuss dependency and breaking API changes with the maintainers first.
- For new models and datasets, document the source, units, epoch, validity range, and expected error.

Use [GitHub issues](https://github.com/blcklab/siriusx/issues) for bugs. For a vulnerability, follow the [security policy](SECURITY.md).
