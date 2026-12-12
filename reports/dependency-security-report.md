# Dependency Security Report

## Audit Environment

- Audit date: 2026-12-12
- Node.js: v22.19.0
- npm: 10.9.3
- Operating system: Windows
- Audited component: Backend

## Audit Results

| Command | Result |
|---|---|
| npm audit | 11 findings: 5 moderate, 4 high, 2 critical |
| npm audit --omit=dev | 4 high-severity findings |
| npm audit fix --dry-run --ignore-scripts | 11 findings remain |

The npm totals include propagated dependency findings.

## Affected Dependencies

| Package | Severity | Advisory |
|---|---|---|
| @vitest/mocker | Moderate | GHSA-82fw-gwwq-j7x9 |
| @vitest/mocker | Moderate | GHSA-qxg6-89mg-rqv8 |
| deepmerge-ts | High | GHSA-ggr8-5vv4-36mx |
| effect | High | GHSA-38f7-945m-qr2g |
| effect | High | GHSA-7589-6fvf-x4pw |
| glob | Moderate | GHSA-3g3m-2fjr-6pw4 |
| glob | Moderate | GHSA-c6wh-w8c3-cv3g |
| minimatch | Moderate | GHSA-g3hv-75wg-m249 |
| minimatch | Moderate | GHSA-c859-jr93-m5j4 |
| tinypool | Critical | GHSA-5gmw-xhrv-c9v3 |
| tinypool | Critical | GHSA-85c8-ppgw-ccpr |

Advisory details are available at:
https://github.com/advisories

## Development Dependency Exposure

Vitest 3.2.7 and @vitest/coverage-v8 3.2.7 are
declared as development dependencies.

Tinypool 1.1.1 is a transitive dependency of Vitest.

The two critical findings concern prototype pollution
and potential remote code execution in Tinypool.

These findings disappear from the audit when development
dependencies are omitted. They remain relevant to
development and testing environments.

## Production Dependency Exposure

The installed Prisma dependency chain includes:

- @prisma/client: 6.19.0
- prisma: 6.19.0
- @prisma/config: 6.19.0
- deepmerge-ts: 7.1.5
- effect: 3.18.4

Although Prisma CLI is declared as a development dependency,
@prisma/client declares Prisma as an optional peer dependency.

The Prisma configuration dependency chain remains present
in the npm audit performed with development dependencies
omitted.

The reported risks include stack exhaustion, asynchronous
context contamination and regular-expression denial of
service.

Exploitability through the application's REST API has not
been established. The absence of confirmed exploitability
does not establish that these dependencies are safe.

## Remediation Assessment

A non-forced npm audit fix dry run proposed updating Prisma
to 6.19.3 and Effect to 3.21.0.

The proposed updates did not reduce the reported vulnerability
count or severity distribution.

npm recommended breaking upgrades to Prisma 7.10.1 and
Vitest 5.1.2 to address the remaining findings.

These upgrades were not applied because they require
compatibility assessment and regression testing.

## Residual Risk and Recommendations

The verified dependency versions are retained for assessment
reproducibility.

The reported vulnerabilities remain unresolved.

Recommended future actions:

- Evaluate supported patched dependency versions.
- Upgrade Prisma CLI and Prisma Client together where required.
- Upgrade Vitest and its coverage provider together.
- Repeat automated tests, builds and migration verification
  after dependency changes.
- Re-run full and production-only dependency audits.
- Keep development tooling out of production environments
  wherever possible.
- Avoid exposing test servers or development tooling to
  untrusted networks.
- Complete deployment-specific security hardening before
  production use.

This report documents known dependency risks and does not
constitute a comprehensive application security assessment.

The application should not be considered production-ready
on the basis of its automated test results alone.
