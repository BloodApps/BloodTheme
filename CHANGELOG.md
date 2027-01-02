# Changelog

All notable changes to BloodTheme are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `controls.facet_bar` and `controls.facet_panel`: a search with a filter of several values in several categories,
  with counts, one search over all of them, switches that are signs, a button to choose several rows and a chip
  for each chosen value. `Icon.Filter` and `Icon.Boxes`; a `match` over `Icon` needs those cases.
- `controls.media_head_sorted`: column heads that sort. `MediaRow.rating` shows five stars and `MediaRow.edit` a
  pencil, so `RowAction` has `Rate` and `Edit` and a `match` over it needs those cases.
- `RowSound.Silent`, a grey play sign for a row without sound; a `match` over `RowSound` needs that case.
- `RowWords.lead_mark` puts the badges of versions in a column before the button of the sound, and
  `RowWords.keep_final` shows the kept version as a mark instead of a button.
- A narrow row with such a column keeps its name readable: the length goes first and the button of the
  versions shows its number only.

- `Bloody.energy`, `at_drop` and `surprise`: how much he dances, how wild he gets at a drop of the music and how
  much chance is in it. He goes wild at a drop by himself, and `Bloody.go_wild` shows what a drop does.
- `SoundPulse.drops` counts the drops that it heard, and `SoundPulse.pace` sets how fast the waves run.
- `controls.waves_around` draws the waves around any box, such as the preview of a choice.
- `SoundWaves.colours` colours every kind, not only `Tinted`.
- `controls.segmented_id`.
- `MusicPlayer.steps`: buttons for the one before and the one after on `controls.player_island`. A wide island puts
  them above the progress, with one for a random order. `PlayerAction` has `Previous`, `Next` and `Shuffle`, so a
  `match` over it needs those cases.
- `MusicPlayer.runs`: a name that does not fit runs through on the island instead of being cut.
- `PlayerMarks.buttons`, `view_switch` and `double_press`: leave out the comment and heart buttons, switch between
  the own lane and the waveform with two signs, and write a comment with a double press. `MarkAction` has `Show`
  and `Write`, so a `match` over it needs those cases.
- `controls.player_play_id`, `player_step_id` and `player_stacked`. `player_line_id`, `player_mark_id`,
  `player_handle_id` and `player_seek_id` now take the `MusicPlayer` that is drawn.
- `Icon.Up`, `Previous`, `Next`, `Shuffle` and `Lane`. A `match` over `Icon` needs those cases.
- The button that folds `controls.player_island` shows an arrow down, and up while it is folded.
- `RowWords.keep_text` and `kept_text`: a wide row of a version has a button with this text, and
  `controls.media_choose_id` is its id. `RowFold.text` says the number of versions in words. `RowFold`
  is no longer `Copy`.
- A row of a version is a card of its own, and the button of the versions is a filled pill.
- `ProfileCard.portrait`: a picture of the person on top of a profile card, with the sign of a person while
  there is none.
- `Icon.Copy` and `Icon.Leave`. A `match` over `Icon` needs those cases.
- `Icon.Undo`, `Redo`, `Replace` and `Chain`. A `match` over `Icon` needs those cases.
- `controls.Bloody` and `controls.bloody`: the mascot as company in a window. He rests where he is not in the way,
  follows the pointer a little and avoids it, dances to the music with waves that leave his skin, says a text in a
  speech bubble, and has hearts for eyes when something is loved. He never takes a click.
- `controls.pick_row`: a row of a list to choose several of something, with a box, a picture and a word at the
  end (`controls.PickItem`). The whole row ticks it.
- `MusicPlayer.waves`: waves around `controls.player_island` that move with the music. `controls.SoundWaves` has six
  kinds, an opacity and a strength, and `controls.SoundPulse` hears the sound and its beats.
- `MusicPlayer.volume`: a speaker on `controls.player_island` that turns the sound off and on. The wheel over it and
  Up and Down on it change the volume. `controls.volume_card` is a small card with a fader above it, for while the
  mouse is there. `Fader.filled` gives a fader a round handle and a full line, and there are icons of a speaker.
- `controls.media_row`: a download that runs can be stopped at its ring (`RowWords.stop`). `RowAction` has `Stop`, so a
  `match` over it needs that case.
- `controls.media_row`: a box to choose several rows (`RowWords.select`, `MediaRow.selected`), a button with three dots
  for a menu (`RowWords.more`) and the badge of the chosen version in the button of the versions (`MediaRow.chosen`).
  `RowAction` has `Select` and `More`, so a `match` over it needs those cases. `Icon.More` is new.
- `controls.star_rating`: five stars that rate something. A press on the last given star takes the rating
  away. A `match` over `Icon` needs the new `.Star` and `.StarFull`.
- `controls.side_handle`: the edge of a side bar that the mouse drags wider or narrower, for a bar on the left or
  on the right. `controls.side_size` keeps the width between `SideLimits.min` and `max` and folds the bar when it
  is dragged shut. `controls.sidebar_nav_sized` is `sidebar_nav` with a width of your own.
- `controls.faded_text`: one line that fades out where it is too long, instead of being cut with "…". The places
  of `sidebar_nav` use it.
- `Choice.options`: a line of `controls.choice_menu` with a few names side by side, of which one is in use. A press
  on one arrives as `ChoiceAction.Set`, so a `match` over `ChoiceAction` needs that case.

### Changed

- The column heads of `controls.media_head_sorted` get no fill under the pointer or while pressed.
- The button that chooses a version of a media row stands in the room of its title, so the columns of versions
  line up with those of songs. The box that ticks a row has no fill behind it under the mouse.
- The `Fine` waves are two thin lines close to the island, without rings.
- No light frames at rest: buttons, chips, boxes to tick, the format of a row, tracks and discs have a soft fill
  instead of a grey line around them. Coloured edges and the quiet lines of panels stay.
- `controls.player_island` has its progress in the middle, to the sides and in height, with more room to the two
  times. A long name gives way to the progress. An island with marks is 4 points higher for that. A small island has
  the same room on all sides of its names.
- Nothing gets a white frame for being chosen, pressed or for having the keyboard: every control fills it
  instead, and the controls no longer ask for the focus ring of `ui`. This covers buttons, rows, tabs, menus,
  chips, swatches, switches, knobs, faders, fields and the drawn controls. Only the cursor of `step_sequencer`
  and `drum_grid` keeps its ring. Panels that open over the window have a quiet line around them.
- An open `controls.comment_card` has the bin beside the pen, and Delete on a sign of `controls.player_island` sends
  the new `MarkAction.Remove`, so a `match` over `MarkAction` needs that case.
- `controls.sidebar_nav`: the chosen place is filled, a step lighter than the light under the mouse, and has
  no frame around it.
- `controls.window_bar` sets the app name (`WindowBar.title`) in the middle of the bar, not at its start.

### Added

- `controls.rising_hearts`: hearts that leap up from a place, in different directions, and fade, for the moment
  somebody loves something. [How things move](docs/motion.md#the-one-celebration) says when.
- `controls.window_menu`: the menu of a window, one panel with a search on top, the groups on the left and their
  entries on the right. The button that opens it is `WindowBar.menu`; its press arrives as `.Menu`, so a `match`
  over `WindowAction` needs that case, and `WindowWords` has its name in `menu`.
- `controls.comment_card`: a comment at a place of a song, as a card that points to it. It pops up word by word, can
  be opened to read, and grows into the card that writes, loves, saves and removes it. `controls.comment_behind`
  takes the presses beside it. `controls.Icon` has the new `.Edit`, `.Save` and `.Close`.
- `controls.player_island` shows marks: comments and hearts at a spot or over a part of what plays, in a lane over
  the progress or over a waveform (`MusicPlayer.marking`, `PlayerMarks`, `PlayerMark`). A sign opens its mark and can
  be dragged to another place, a drag in the lane marks a part, and three buttons comment, love and choose what is
  shown. All of it comes as `PlayerAction.Mark`, so a `match` over `PlayerAction` needs it, and one over `Icon` needs
  the new `.CommentFull` and `.Eye`. `controls.player_island_height` says how high such an island is.
- `controls.tag_menu`: the tags that fit what is being typed, in groups, as a card at the caret of a text field.
- `controls.media_row` can show a picture, such as the cover of a song: `MediaRow.picture` fills the button
  before the title, and its sign lies on the dimmed picture.
- `controls.music_player` and `controls.player_island` have a small size (`MusicPlayer.compact`): the button and
  the names, without the progress. The island grows and shrinks from one size to the other. With
  `MusicPlayer.folds` it has a button that sends `.Fold`, named by `PlayerWords.show_progress` and
  `hide_progress`. A `match` over `PlayerAction` needs `.Fold`, and one over `Icon` needs the new `.Left`.

## [0.4.0] - 2027-01-01

### Added

- `controls.player_island`: the music player as an island floating above the bottom edge, which is not drawn while
  nothing is chosen and rises and fades in when something plays.
- `controls.music_player`: the name of what plays and the second line can be pressed (`title_opens`,
  `subtitle_opens`), such as to open the page of a song or an artist.
- The websites move by the rules of [How things move](docs/motion.md): the menu folds smoothly, parts of a page appear when
  they are scrolled into view, the light of a choice glides, and light and dark fade into each other. It comes with the
  shared menu (`web/movement.js`), so a website needs no change for it.
- [How things move](docs/motion.md): one set of rules for the movement of windows, controls, and things that come and go, with
  the times of each theme. `controls.presence`, `controls.movement_token`, `controls.movement_curve` and
  `controls.movement_fade` follow it in Blood, and `theme.Motion.bounce`
  says how far a theme swings.
- `controls.order_list`: a list whose order the user sets by dragging a handle or with Up and Down, with a button
  that takes a row out; `controls.order_move` moves the item in the list of the app.
- `controls.media_row` can show the versions of a song, all off unless a row asks: a button that folds
  them open (`fold`, `.Fold`), rows that are indented under their song (`child`), a badge with letters
  (`mark`), a button for the version to keep (`keep`, `.Keep`), a sound that plays elsewhere
  (`.Elsewhere`) and a download button in the column of the format (`fetch`).
- `controls.media_row` can show a heart (`like`, `.Like`, `media_like_id`), with the new signs
  `controls.Icon` `.Heart` and `.HeartFull`.
- `controls.media_row` can show a speech bubble with the number of comments (`comments`,
  `.Comments`, `media_comments_id`), with the new sign `controls.Icon.Comment`.
- `controls.colour_swatches`: a row of round colour samples to choose one colour from, by mouse or
  keyboard, with a name per colour for screen readers.
- The websites share one menu (`web/menu.js`) that every page loads when it is shown, so that a change to it or a new
  page is on all websites at once. It folds to a strip of logos and stays folded on every website.
- `controls.movement_enter` and `controls.movement_leave`: the styles that let a dialog or a menu of an app appear and fade away.
- `controls.progress_bar`: a bar that is filled as the theme draws progress and glides to a new value, or shows a piece that runs
  along it while the end is not known.
- `controls.fading_look`: one line at the top of `draw` lets all colours fade when the user changes the theme or switches to light.
- `controls.movement_number`: a number on its way to a new value, such as how far a bar is filled.

### Changed

- `controls.sidebar_nav`: while it folds and opens, every sign keeps its place, the words fade and the edge slides. Folded, the
  groups stay apart. Find its button that folds with `controls.nav_fold_id`, because that id is a new one.
- The bar of `controls.running_card` and `controls.progress_ring` glide to a new value. What `controls.thinking`,
  `controls.tool_chips`, `controls.task_plan` and the sources of `controls.streaming_text` unfold fades in.
- `controls.choice_menu`, the menus of `controls.filter_bar` and `controls.sign_in_modal` come and go: a menu travels out of its
  button, and the window darkens behind the dialog. An app needs no change, but a test without a window has to send
  `ui.Input.Tick` before it presses something in them, because they start transparent.
- Switches, choices, lists, tabs, the side bar and arriving cards move with the times of the chosen theme, where all
  themes had the same 0.4 seconds before. In X-ray and with `less_motion` they change at once. An app needs no change for it.
- **Breaking:** an app that builds a `theme.Motion` itself has to set `bounce`.
- **Breaking:** a `match` over these needs new cases: `controls.RowSound` (`.Elsewhere`),
  `controls.RowAction` (`.Fold`, `.Keep`, `.Like` and `.Comments`), `controls.Icon` (`.Heart`, `.HeartFull`
  and `.Comment`) and `controls.PlayerAction` (`.Title` and `.Subtitle`).
- BloodTheme now needs Blood 0.0.30, and its `ui` is the one of that release. An app sets `toolchain`
  to 0.0.30 when it takes this commit, and follows the `UPGRADE.md` of the releases from 0.0.27 on.
- Linux: windows follow fractional scaling on Wayland.

### Fixed

- Linux: a window with its own frame shows an arrow for resizing at its edges and corners, and the corners are easier
  to hit.
- The ground of `controls.sidebar_nav` follows the edge of the window at once while the user changes its size.
- Linux: a window with its own frame has round corners, unless it fills the screen. On X11 this needs a compositor.

## [0.3.0] - 2027-01-01

### Added

- `Window.frame` in the patched `ui`, on Linux, Windows and macOS: an app can take the system's frame away and move, minimize and maximize its window; the edges resize it. On macOS the system's buttons stay, and `controls.WindowBar` leaves room for them with `system: true`.
- `controls.window_title_tall` and `controls.WindowBar.tall`: a higher title and window bar, for a column next to a bar with tabs.
- `controls.card`, `controls.list_row`, `controls.caption`, `controls.empty_card` and `controls.button`: a card with rows of a sign, a name, a second line and a state, its empty state, and a primary or secondary button with a word.
- `controls.Icon` has the signs `.Home`, `.Key`, `.Drop`, `.Apps`, `.Plug`, `.Gear`, `.Right`, `.Drum`, `.Note`, `.Keys`, `.Microphone`, `.Wave`, `.Layers` and `.Curve`.
- `controls.sidebar_nav` can show an account line at the foot (`NavWords.account`, `account_kind`), and leaves its head out when there is no name and `fold` is empty, to sit under a window title.
- `web/`: the template for the websites of the apps. It builds an English and a German page from the
  texts and pictures of one app, with the theme Vein, the menu with the animated logos of all apps,
  the footer, Bloody and the blood between the pages.
- The menu of the websites links to the page of every app, now that all of them are online.
- `controls.step_row` and `controls.step_levels`: rows of steps in groups of four, switched by a press, a drag or the keyboard, and a strip that sets the strength of each step.
- `controls.knob`: a rotary knob for a value in a range, turned by dragging, the scroll wheel and the keyboard, with fine steps and a double click back to the default.
- `controls.bar_chart`: a row of bars with labels, one of them marked; each value can be read with
  the keyboard and a screen reader, in the texts the app passes.
- `controls.option_tiles`: one choice from a grid of tiles with a title and two short lines; a tile
  that does not fit says why and cannot be chosen.
- `controls.running_card`: something that runs and costs money, with its state, name, a large value, a
  line, the progress of a start and a button to stop or start it.
- `controls.fader`, upright or lying: dragged, turned with the wheel or moved with keys, and a double click goes back to its default.
- `controls.level_meter`: a level with its held peak and a mark for clipping, as one bar or in blocks.
- A double click on the empty part of the window bar maximizes or restores the window.
- Tabs in the window bar (`controls.window_tab_bar`), each with a name, a state dot and an optional short value, and a button to add one.
- `controls.value_curve`: a value over time as a curve through points that are added, moved and removed with the mouse and the keyboard, following a zoomed and scrolled view.
- `controls.waveform`: a sound drawn as a waveform, with a selection, numbered cut marks and fade handles at both ends, for the mouse, the keyboard and screen readers, and `controls.Peaks`, which keeps long sounds quick to draw.
- `controls.piano_roll`: notes on a grid of pitches and time that are drawn, selected, moved, stretched and removed with the mouse or the keyboard, with a strip below for the strength of each note. `controls.PianoRoll` holds the notes, and many of them stay quick to draw.
- `controls.timeline`: tracks in foldable, coloured groups with clips that are placed, moved, trimmed, faded and cut along a ruler with named sections and a playhead, with lanes for values over time, for the mouse, the keyboard and screen readers. `controls.Timeline` holds the tracks and clips, and large projects stay quick to draw.

### Changed

- **Breaking:** a `match` over these needs new cases: `controls.Icon` (the new signs listed under Added) and `controls.WindowAction` (`Drag`, which asks the app to move its window).
- Showcase: the menu and footer of all BloodApps websites, with the logos of the apps, Bloody and the
  same blood between the pages.

## [0.2.1] - 2027-01-01

### Fixed

- The music player is a card like the others, with a centred play sign and a calmer progress edge.
- The marked search result and the chosen place of the sidebar are filled instead of framed.
- The search field of the filter bar is a pill, like the buttons beside it.
- "Open" of the credential card is a button with an edge.
- The chips of the automation sentence have a softer edge.
- Showcase: the hover of a task follows its round shape, changed rows and sentence lines have room
  between them.

## [0.2.0] - 2027-01-01

### Added

- Small parts in `controls`: a token chip, value pill, status pill and entity chip, a switch, a segmented control, a progress ring and a text row.
- The controls for an assistant can do more, such as: several answers to a question, why a request is asked and "Undo" after answering, evidence beside an ask, details of tasks and tool calls, a list of sources, a pager, legend and shares for findings, and filter chips with counts. The [README](README.md#controls) lists each.
- `controls.window_title` and `controls.window_bar`: the parts of a window frame of your own, with window buttons and buttons that show and hide a left and a right side area. Taking the system's frame away is not included yet.
- `Look.shadows`, which `Look.of` takes from the theme.
- [How the controls compare](docs/beautiful-ui.md) with the [reference repository of Beautiful UI](https://github.com/slev12397/beautiful-ui).

### Changed

- **Breaking:** `controls.insight_cards` takes the finding to show, shows one at a time and sends `controls.InsightAct`.
- **Breaking:** `controls.streaming_text` takes `sources_open` before the follow-ups.
- **Breaking:** `controls.selection_actions` takes a `controls.SelectionBar` and `controls.SelectionWords` and sends `controls.SelectionAction`.
- **Breaking:** `controls.context_cards` takes `controls.ContextWords`.
- **Breaking:** `controls.table_filter_id` no longer takes `across`.
- **Breaking:** a `match` over these needs new cases: `AgentAskAction` (`Fold`, `Unfold`, `ShowAgain`), `QuestionAction` (`Restart`), `RequestState` (`Sending`, `TimedOut`), `RequestAction` (`Undo`), `ScreenAction` (`Open`), `TuneAction` (`Set`), `AnswerAction` (`Sources`), `PlanAction` (`Toggle`), `ChatAction` (`Button`), `PromptAction` (`Attach`), `RecordAction` (`SelectAll`) and `NavAction` (`Name`, `Search`, `Footer`).
- The controls look and behave closer to Beautiful UI: cards cast a shadow and fade in, buttons are pills in several kinds, and tables, tasks, navigation, chat and the other cards have a new layout. With `less_motion` they stand still.
- The showcase page shows the controls as they are now and can be tried out.

## [0.1.0] - 2026-12-31

The first release.

### Added

- The package `theme`, which an app can load from Git. It needs no access rights and has no dependencies.
- Seven themes, each in dark and light: Vein (the default), Arterial, Plasma, Oxygen, Monitor, X-ray and Rescue. `theme.all()` lists them and `theme.find(id)` picks one.
- `theme.hex`, which writes a colour as `#rrggbb`.
- `stylesheet/themes.css` with the same values for apps and websites without Blood.
- An example that turns a theme into styles of Blood's `ui` library.
- The surfaces, borders and texts of all themes but X-ray are calm and nearly neutral, and the theme shows mainly in its accent. Rescue dark is Prussian blue.
- All themes but X-ray share compact shapes: corners of 6, 10 and 14 points, borders of one point, soft short shadows, controls 36 points high, the font Inter and JetBrains Mono for code.
- Every theme now has sizes for text, spacing and corners, line widths, shadows, control heights and movement, also as CSS custom properties.
- `corners.round` in every theme, and `--radius-round` in the CSS file, for switches, thin bars and round buttons.
- A menu of choices in `controls`, at any button. The format of a list row can be a button that opens it, and a row can show a problem while its sound is fine.
- A loading row names no percent while its download has not started.
- A switch of the filter bar that is on has a check, so that colour is not the only sign of it.
- A narrow layout for phones. Below 520 points a list row stands in two lines and the column heads are left out, and below 520 points the filter bar puts its chips into two or three columns.
- A filter bar in `controls`, with a search field, menus and switches, for above a list.
- A bin at the end of a list row, for apps that let the user delete from a list.
- Rows for a list of songs in `controls`, with a button to play, pause or download, the source, format, length, size and a link. New signs for download, link and three sources.
- The package `controls` with a music player bar in the look of every theme. `ui.sh` brings it to apps.
- The package `signin`, which makes the page the browser shows after a sign-in, in the app's name and theme, in German and English, dark or light. `ui.sh` brings it to apps. [How to use it](docs/signin-page.md).
- A sign-in dialog in `controls`, which shows that the app waits for the browser, that it finishes the sign-in, and that it worked or why it did not.
- Sign-in buttons for Google, ChatGPT, GitHub and Claude in `controls`, in light and dark, with the logo and look of each provider, alone or several in one size. Google's button font, Google Sans Medium, is in `theme/fonts/`. [How to use them](docs/signin-buttons.md).
- The showcase page plays the music player, with the moving progress of every theme.
- A showcase page of all themes at [bloodtheme.bloodapps.org](https://bloodtheme.bloodapps.org/), dark and light, in English and German.
- A profile card in `controls`, with a badge with initials, the name, a text, a highlighted line and buttons, for people such as the members of a team.
- Three controls after [Beautiful UI](https://www.beautifului.dev/) in `controls`: a loading line with a moving sign and the time, the steps an assistant took, which open and close, and an answer with its sources, buttons and follow-up questions.
- Four cards for apps with an assistant in `controls`, after [Beautiful UI](https://www.beautifului.dev/): a question with choices, a request for permission that can lapse, an ask with further asks waiting behind it, and a recommendation with its confidence.
- For the work of an assistant in `controls`, after [Beautiful UI](https://www.beautifului.dev/): the tools it used as compact lines, task rows with their states, a plan that is approved and then runs, and a code block with added and removed lines.
- For chatting with an assistant in `controls`, after [Beautiful UI](https://www.beautifului.dev/): a conversation with tabs, the field to ask with attachments, suggestions and model, cards for looked-up knowledge and actions for a marked piece of text.
- For an assistant and its setup in `controls`, after [Beautiful UI](https://www.beautifului.dev/): a view of what it is doing, its picture, connecting a service with a key that is never drawn, and settings turned up and down.
- For findings and automations in `controls`, after [Beautiful UI](https://www.beautifului.dev/): insight cards with a small chart, a flow of steps and a rule written as a sentence.
- For tables in `controls`, after [Beautiful UI](https://www.beautifului.dev/): records that can be sorted and selected, and a comparison of old and new values to accept or discard.
- For finding things in `controls`, after [Beautiful UI](https://www.beautifului.dev/): a navigation at the side that folds, a search over everything with grouped results, and a table with filters and sortable columns, which becomes cards on a narrow screen.
- The fonts of every theme with their licences in `theme/fonts/`, `theme.heading_font` for headings with letters that a font lacks, and an example that loads the fonts into a window.
- `ui.sh`, which puts Blood's window library `ui`, with a patch for text and input methods on Linux, and `theme` into the build folder of an app. [The guide](docs/window.md) says what an app has to do.

[Unreleased]: https://github.com/BloodApps/BloodTheme/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/BloodApps/BloodTheme/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/BloodApps/BloodTheme/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/BloodApps/BloodTheme/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/BloodApps/BloodTheme/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/BloodApps/BloodTheme/releases/tag/v0.1.0
