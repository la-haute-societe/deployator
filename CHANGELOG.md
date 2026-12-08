# Changelog
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]


## [4.0.0] - 2026-12-08
### Breaking changes
  - Node.js 22.17 or later is required (Node.js 26 LTS recommended)
  - The package is now a native ES module, published without build step (no more `dist` folder)
  - Requires [ssh-deploy-release 5](https://github.com/la-haute-societe/ssh-deploy-release/blob/master/CHANGELOG.md)
### Added
  - ES module configuration files (`export default`) are supported
  - `deployator init` creates an ES module configuration file when needed (`.mjs` file, or `.js` file in a package
    having `"type": "module"`)
### Fixed
  - Exit with code `1` when an operation fails (connection error, failing remote command, removal not allowed...)
  - Display configuration errors without stack trace
  - Description of the `remove` command
### Updated
  - Bumped all dependencies to their latest version (`chalk` 6, `yargs` 18...): no known vulnerability
  - Removed `extend`, `make-dir` and Babel dependencies
  - Tests now use the Node.js test runner


## [3.0.0] - 2022-06-02
### Updated
  - Bump ssh-deploy-release to 4.0.0

[Unreleased]: https://github.com/la-haute-societe/deployator/compare/4.0.0...HEAD
[4.0.0]: https://github.com/la-haute-societe/deployator/compare/fdf0aec...4.0.0
[3.0.0]: https://www.npmjs.com/package/deployator/v/3.0.0
