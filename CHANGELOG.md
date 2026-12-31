# Changelog

All notable changes to BloodTheme are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Rescue dark is Prussian blue instead of black.
- The surfaces, borders and texts of all themes but X-ray are calm and nearly neutral. The theme shows mainly in its accent.
- All themes but X-ray share compact shapes: corners of 6, 10 and 14 points, borders of one point, soft short shadows, smaller texts and spacing, and controls 36 points high. Monitor is no longer square.
- All themes but X-ray use the font Inter, and JetBrains Mono for code. The files of the other fonts are gone from `theme/fonts/`.

### Added

- For finding things in `controls`, after [Beautiful UI](https://www.beautifului.dev/): a navigation at the side that folds, a search over everything with grouped results, and a table with filters and sortable columns, which becomes cards on a narrow screen.
- For tables in `controls`, after the same: records that can be sorted and selected, and a comparison of old and new values to accept or discard.
- For findings and automations in `controls`, after the same: insight cards with a small chart, a flow of steps and a rule written as a sentence.
- For an assistant and its setup in `controls`, after the same: a view of what it is doing, its picture, connecting a service with a key that is never drawn, and settings turned up and down.
- For chatting with an assistant in `controls`, after [Beautiful UI](https://www.beautifului.dev/): a conversation with tabs, the field to ask with attachments, suggestions and model, cards for looked-up knowledge and actions for a marked piece of text.
- For the work of an assistant in `controls`, after [Beautiful UI](https://www.beautifului.dev/): the tools it used as compact lines, task rows with their states, a plan that is approved and then runs, and a code block with added and removed lines.
- Four cards for apps with an assistant in `controls`, after [Beautiful UI](https://www.beautifului.dev/): a question with choices, a request for permission that can lapse, an ask with further asks waiting behind it, and a recommendation with its confidence.
- Three controls after [Beautiful UI](https://www.beautifului.dev/) in `controls`: a loading line with a moving sign and the time, the steps an assistant took, which open and close, and an answer with its sources, buttons and follow-up questions.
- A profile card in `controls`, with a badge with initials, the name, a text, a highlighted line and buttons, for people such as the members of a team.
- A showcase page of all themes at [bloodtheme.bloodapps.org](https://bloodtheme.bloodapps.org/), dark and light, in English and German.
- The showcase page plays the music player, with the moving progress of every theme.
- Sign-in buttons for Google, ChatGPT, GitHub and Claude in `controls`, in light and dark, with the logo and look of each provider, alone or several in one size. Google's button font, Google Sans Medium, is in `theme/fonts/`. [How to use them](docs/signin-buttons.md).
- A sign-in dialog in `controls`, which shows that the app waits for the browser, that it finishes the sign-in, and that it worked or why it did not.
- The package `signin`, which makes the page the browser shows after a sign-in, in the app's name and theme, in German and English, dark or light. `ui.sh` brings it to apps. [How to use it](docs/signin-page.md).
- The package `controls` with a music player bar in the look of every theme. `ui.sh` brings it to apps.
- Rows for a list of songs in `controls`, with a button to play, pause or download, the source, format, length, size and a link. New signs for download, link and three sources.
- A bin at the end of a list row, for apps that let the user delete from a list.
- A filter bar in `controls`, with a search field, menus and switches, for above a list.
- A narrow layout for phones. Below 520 points a list row stands in two lines and the column heads are left out, and below 520 points the filter bar puts its chips into two or three columns.
- A switch of the filter bar that is on has a check, so that colour is not the only sign of it.
- A loading row names no percent while its download has not started.
- A menu of choices in `controls`, at any button. The format of a list row can be a button that opens it, and a row can show a problem while its sound is fine.
- `corners.round` in every theme, and `--radius-round` in the CSS file, for switches, thin bars and round buttons.
- Every theme now has sizes for text, spacing and corners, line widths, shadows, control heights and movement, also as CSS custom properties.
- The fonts of every theme with their licences in `theme/fonts/`, `theme.heading_font` for headings with letters that a font lacks, and an example that loads the fonts into a window.
- `ui.sh`, which puts Blood's window library `ui`, with a patch for text and input methods on Linux, and `theme` into the build folder of an app. [The guide](docs/window.md) says what an app has to do.

## [0.1.0] - 2026-12-30

### Added

- The package `theme`, which an app can load from Git. It needs no access rights and has no dependencies.
- Seven themes, each in dark and light: Vein (the default), Arterial, Plasma, Oxygen, Monitor, X-ray and Rescue. `theme.all()` lists them and `theme.find(id)` picks one.
- `theme.hex`, which writes a colour as `#rrggbb`.
- `stylesheet/themes.css` with the same values for apps and websites without Blood.
- An example that turns a theme into styles of Blood's `ui` library.

[Unreleased]: https://github.com/BloodApps/BloodTheme/commits/main
[0.1.0]: https://github.com/BloodApps/BloodTheme/commits/main
