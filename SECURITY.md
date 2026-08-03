# Security policy

## Supported versions

Only the latest published SiriusX release line receives security fixes.

## Reporting a vulnerability

Report vulnerabilities privately through the security-advisory feature of the project repository. Do not open a public issue for an unpatched vulnerability.

Include the affected version, public entry point, reproduction steps, impact, and any suggested mitigation. Astronomy accuracy disagreements without a security impact should be reported as regular correctness issues with reference data and units.

## Scope

SiriusX performs local calculations and makes no automatic network requests. Applications remain responsible for validating untrusted catalog files, boundary datasets, and external Earth-orientation data before passing them to the library.
