# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-01-13

### Added

- `calculateRoi()` — payback period, gross/net monthly savings, annual net
  savings, first-year ROI %, and first/three-year net value from hours saved,
  hourly cost, implementation cost, and subscription cost.
- `sensitivityRange()` — pessimistic/expected/optimistic scenarios by varying
  hours saved (default ±25%).
- Input validation with typed `InvalidInputError`.
- Dual ESM/CJS build with TypeScript declarations.
- Interactive Next.js demo in `demo/`.
