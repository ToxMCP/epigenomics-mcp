# Changelog

All notable changes to the Epigenomics MCP schema contracts will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.1] - 2026-12-24

- Resolve published advisories in the npm dependencies of 0.3.0, including
  cross-spawn, Hono, `@hono/node-server` and Zod.
- Update the MCP client and server to 2.4.0 and the Node adapter to 2.1.2.
  Use Zod 4.6.7 and its native Draft 7 exporter. Preserve the published
  tool schemas and benchmark outputs. Validation now rejects unsafe
  integers and non-finite numbers.
- Refresh the isolated SDK 1 client, npm and optional Python dependency
  locks. Record the installed SDK versions in the compatibility tests.

## [0.3.0] - 2026-10-02

- Migrate the active TypeScript server to stable MCP SDK 2.2.0 with modern
  2026-07-28 stdio/HTTP serving and private catalog cache hints.
- Preserve released Zod 3 validation and Draft 7 tool schemas through a public
  Standard Schema adapter; retain scientific algorithms and benchmark goldens.
- Retain SDK1 stdio, older HTTP revisions, stateless JSON responses and existing
  authentication, Host/Origin, body, rate and filesystem access guards.
- Add actual SDK1/SDK2 client parity checks against installed npm packages and
  protocol/security tests, including parallel real calculations.
- Keep the separate Python governance runtime and legacy analysis extra bounds.
- Restrict Python package discovery to the actual governance package so direct
  and source-distribution wheel builds have identical package metadata.

## [0.2.2] - 2026-10-01

### Security

- Update the MCP TypeScript SDK within v1 to 1.31.0 and require patched
  optional Python compatibility SDK versions (>=1.30.0,<2).
- Patch Vitest development tooling and Nanoid, and include development
  dependencies in local, CI, and weekly npm advisory checks.
- Refresh patched production npm dependencies while retaining the MCP SDK v1
  transport and tool surface.
- Refresh optional Python compatibility dependency locks and security floors.
- Use Node.js 24 LTS for containers and default CI jobs, with Node.js 22 and 24
  regression coverage; Node.js 20 is no longer supported.
- Add weekly dependency advisory checks and Dependabot updates.

### Added

- Explicit bounded-batch streaming ingestion for authorized complete and
  gzip-compressed feature tables, with compressed-source and
  decompressed-content SHA-256 evidence.
- A reproducible three-source public-data panel covering full GEO GSE67005 and
  GSE84189 MeDIP matrices plus an ENCODE replicated-peak structural-ingestion
  case.
- A manually dispatched public-data validation workflow with cached,
  reviewable reports.
- Explicit structural, comparison-only, minimum dose-response, and preferred
  dose-response readiness states in design-validation and ingestion outputs.
- Machine-readable comparison and dose-response blocker codes in design
  validation and feature-qualification outputs.
- A bounded `assess_response_patterns` MCP tool that collapses duplicate
  numeric dose labels, reports transparent group-mean response shapes, and
  explicitly leaves trend significance, biological significance, and BMD
  suitability unassessed.
- A reproducible GSE152749 real-data fixture derived from 12 checksummed
  multi-dose ATAC-seq peak files, demonstrating preservation of
  non-monotonic observed patterns without automatic exclusion.
- A bounded `assess_ordered_trends` MCP tool implementing exact or seeded
  Monte Carlo Jonckheere–Terpstra tests, never-zero random-permutation
  p-values, pointwise dose-stratified bootstrap effect intervals, and explicit
  Benjamini–Yekutieli or Benjamini–Hochberg family adjustment.
- A deterministic ADEMP ordered-trend calibration harness covering exact
  references, exchangeable continuous/skewed/tied nulls, imbalance, strong and
  weak trends, non-monotonic responses, heteroscedastic stress cases, Monte
  Carlo agreement, and pointwise-bootstrap coverage. Fresh results are
  release-gated against a reviewed baseline and included in checksummed audit
  evidence.

### Changed

- Design readiness now uses distinct numeric dose levels and observed
  effective biological replicates. Technical replicates do not satisfy the
  biological minimum.
- Feature qualification and Bioactivity-PoD handoff now consume the same
  canonical dataset-level design-readiness assessment. The historical
  one-treated-dose qualification exception has been removed.
- The public-data report now distinguishes file ingestion from comparison and
  dose-response readiness. Baseline-only ENCODE peaks ingest successfully
  without being promoted to comparison or PoD use.
- Design-validation golden outputs were intentionally regenerated to record
  the new readiness fields and corrected blocking behavior.

### Fixed

- Explicit wide-form sample columns are now authoritative, preventing numeric
  annotations such as probe position, peak score, or q-value from being
  misclassified as biological samples.
- Dose-group labels sharing the same numeric dose no longer inflate
  qualification eligibility.
- Dose–batch confounding and insufficient observed biological replication now
  block comparison and dose-response readiness.
- Comparison-only, dose–batch-confounded, structurally invalid, and unsplit
  multi-timepoint designs can no longer emit `accepted_for_pod` features or a
  ready Bioactivity-PoD handoff.
- Undeclared sample-to-group references now return structural validation
  errors instead of allowing replicate assessment to throw.
- Benchmark drift tests now mutate isolated temporary golden copies, removing
  a cross-file race with the release-gate test.
- Exact permutation distributions are cached by group-size and tie pattern,
  preserving results while making repeated feature and calibration inference
  bounded and fast.

## [0.2.1] - 2026-07-27

### Changed

- Restyled the capability snapshot with the emoji-led convention used by newer ToxMCP module repositories.
- Relicensed this and future distributions from MIT to Apache License 2.0. The already-published `v0.2.0` artifacts retain the MIT license included in those immutable artifacts.

## [0.2.0] - 2026-07-27

### Added

- Stateless MCP Streamable HTTP transport with loopback-safe defaults, Host and Origin validation, bearer authentication for non-loopback binds, request-size limits, and rate limiting.
- Protocol-level stdio and HTTP smoke tests using the official MCP client.
- Descriptive, strict tool schemas and explicit tool titles and annotations.
- Production dependency audit and release-security gate.
- A checksummed, source-linked GEO GSE67005 ingestion excerpt, a 10-case MCP evaluation set, and a real-engine 10,000-feature performance gate.
- Reviewed golden-output regeneration command with an explicit confirmation guard.
- Digest-pinned ToxMCP schema-spine projection, conformance tests, and a fail-closed scientific-invariants release gate.

### Changed

- Python distribution is now a dependency-light governance and compatibility package; historical analysis dependencies require the `analysis-compat` extra.
- Docker runtime is Node-only, installs production dependencies only, and runs as an unprivileged user.
- Manifest, CLI declarations, integrations, and documentation now reflect implemented behavior.
- Qualification and handoff tools can consume cell-composition and cytotoxicity profiles emitted by the companion ingestion tools.
- Region-to-gene mapping payloads now flow into mapping-aware qualification rules.

### Fixed

- Stateless HTTP request lifecycle and cross-client request-ID collisions.
- Domain-error tool responses that previously violated declared output schemas.
- Test nondeterminism caused by on-demand `tsx` installation and JSON key-order comparison.
- Misleading placeholder integration receipts that implied external writes had occurred.
- Missing design sample keys that were previously treated as observed values.
- Golden fixtures whose declared scientific expectations were not connected to the executed benchmark path.

## [0.1.0] - 2026-05-05

### Added
- Initial schema contracts for `EpigenomicsFeatureResponsePacket` and `BioactivityPoDHandoffPacket`.
- JSON Schema exports under `schemas/current/`.
- Schema drift detection workflow to block unintentional contract changes.
- Benchmark release gate integrating schema drift, golden drift, missing-output detection, and nondeterminism checks into CI.

### Golden Output Change Policy
Any change to benchmark golden expected outputs (`benchmarks/expected/`) must be accompanied by:
1. An explicit entry in this CHANGELOG under the relevant version section describing the reason for the change (e.g., contract evolution, bug fix, qualification rule update).
2. Regeneration via `npm run benchmark:update` after a clean build.
3. A manual review confirming the diff is intentional and scientifically justified.
4. Verification that the benchmark release gate (`npm run benchmark:gate`) passes with the updated golden files.
