# Changelog

All notable changes to BloodTheme are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- The package `theme`, which an app can load from Git. It needs no access rights and has no dependencies. So far it only has `theme.hex`, which writes a colour as `#rrggbb`. The themes are not there yet.
- `ui.sh`, which puts Blood's window library `ui`, with a patch for text and input methods on Linux, and `theme` into the build folder of an app. [The guide](docs/window.md) says what an app has to do.

[Unreleased]: https://github.com/BloodApps/BloodTheme/commits/main
