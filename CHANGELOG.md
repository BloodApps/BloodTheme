# Changelog

All notable changes to BloodTheme are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-30

### Added

- The package `theme`, which an app can load from Git. It needs no access rights and has no dependencies.
- Seven themes, each in dark and light: Vein (the default), Arterial, Plasma, Oxygen, Monitor, X-ray and Rescue. `theme.all()` lists them and `theme.find(id)` picks one.
- `theme.hex`, which writes a colour as `#rrggbb`.
- `stylesheet/themes.css` with the same values for apps and websites without Blood.
- An example that turns a theme into styles of Blood's `ui` library.

[Unreleased]: https://github.com/BloodApps/BloodTheme/commits/main
[0.1.0]: https://github.com/BloodApps/BloodTheme/commits/main
