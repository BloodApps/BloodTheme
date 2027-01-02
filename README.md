# BloodTheme

Shared themes for apps, as a package for the [Blood language](https://blood-lang.org/) ([source](https://github.com/anomalyco/blood)).

It is for people who write apps in Blood, such as the BloodApps programs, and want them to look alike without keeping their own list of colours. The package needs no access rights (`caps: []`), has no dependencies and does not depend on `ui`.

## Themes

All themes but X-ray have calm, nearly neutral surfaces with a slight tint, and show themselves mainly in the accent. The look follows [Beautiful UI](https://www.beautifului.dev/) by Shane Levine (MIT).

Every theme has a dark and a light version with 15 colours each, and its own sizes, corners, shadows and movement. The tests keep all text at a contrast of at least 4.5:1 (WCAG 2.2), and 7:1 for X-ray.

See them all on the showcase page: **[bloodtheme.bloodapps.org](https://bloodtheme.bloodapps.org/)**. Its source is in [`site/`](site); `site/build.sh <folder>` puts it together with the themes, the fonts and the shared parts of [`web/`](web). [`web/`](web) is also the template for the website of every app, see [its guide](web/README.md).

| Id | Name | Look |
|---|---|---|
| `vein` | Vein | Blood red on neutral surfaces. **The default.** |
| `arterial` | Arterial | Strong red on surfaces with a hint of red |
| `plasma` | Plasma | Warm honey yellow |
| `oxygen` | Oxygen | Cool blue accent, no red |
| `monitor` | Monitor | A heart monitor: green on dark, or red on light |
| `xray` | X-ray | Highest contrast, black and white |
| `rescue` | Rescue | Orange on surfaces with a hint of blue |

| Function | Result |
|---|---|
| `theme.all()` | every theme, the default first, for a list in the settings |
| `theme.find(id)` | the theme with this `id`, or Vein if there is none |
| `theme.hex(rgb)` | the colour `0xRRGGBB` as the text `#rrggbb` |

A `theme.Theme` has `id`, `name`, `about`, `dark`, `light`, `dark_shadows`, `light_shadows` and `design`, so one call gives an app everything. `dark` and `light` are a `theme.Palette`:

| Field | Use |
|---|---|
| `radius` | corner radius in pixels |
| `bg`, `panel`, `raised` | window, panels and cards, a marked or hovered area |
| `side`, `side_text`, `side_quiet` | the side bar and its texts |
| `line` | borders and dividers |
| `text`, `quiet` | normal and less important text |
| `accent`, `on_accent` | the fill of the main button and the text on it |
| `accent_text` | the accent as text or edge on a surface |
| `ok`, `warn`, `bad` | status colours |

### Sizes, shadows and movement

`design` is a `theme.Design` and the same in dark and light. Sizes are in points (CSS pixels).

| Field | Use |
|---|---|
| `text_size` | `small`, `body`, `large`, `h3`, `h2`, `h1`. No text is smaller than 13 |
| `line_height` | in percent of the text size: `155` is 1.55 |
| `heading_weight`, `small_heading_weight` | weight of large and of small headings |
| `space` | distances `xs`, `s`, `m`, `l`, `xl`; `s` is the basic unit of the theme |
| `corners` | `small`, `medium`, `large`. `medium` is the `radius` of the palette. `round` is for switches, thin bars and round buttons: 999 means fully round, and X-ray has a small radius |
| `line_width`, `card_line` | width of borders, and whether a card has one |
| `control_height` | height of buttons and fields. On touch screens use at least 44 |
| `motion` | `press_ms`, `switch_ms`, `open_ms`, `move_ms`, `curve`, `open_distance`, `press_scale`, `bounce`. [How things move](docs/motion.md) says what each is for |
| `progress`, `loading` | which kind of progress bar and loading sign the theme has |

`dark_shadows` and `light_shadows` hold the shadow of a `card` and of a `window` (dialogs, menus, messages). A shadow with `alpha` 0 means none.

### Fonts

`design.fonts` has `text`, `code`, `heading`, `small_heading` and `spare`, each a `theme.Font` with `family`, `weight`, `file` and `system`. The files are in [`theme/fonts/`](theme/fonts), one weight per file, all under the SIL Open Font License; ship their `-OFL.txt` files with your app. Ship the files next to your program, because a Blood program cannot carry them inside. With [`ui.sh`](ui.sh) they arrive in `build/deps/theme/fonts/`. With `blood pkg add` they are only in Blood's package cache, so copy them from `theme/fonts/` of the same commit. [`example.load_fonts`](example/example.blood) loads them into a window and uses the `system` font when a file is missing.

All themes but X-ray use Inter, and JetBrains Mono for code; X-ray keeps Atkinson Hyperlegible, which is made to be easy to read. Choose the font of a heading with `theme.heading_font(design.fonts, text)` or `theme.small_heading_font`: if the heading font of a theme lacks letters of the text, the theme's `spare` draws the whole heading. No theme needs one at the moment.

To change single values, copy the rest:

```blood
let t = theme.find("vein")
let design = theme.Design { control_height: 56, ..t.design }
```

### Edges in `accent_text`

Some accents, such as the orange of Rescue, are too pale to stand alone on a light surface. So **in every theme**, draw an edge in `accent_text` around switches that are on and progress bars. On the side bar, draw that edge in `side_text` instead: there `accent_text` can be invisible.

Nothing gets a frame for being chosen or for having the keyboard: it is **filled**. The controls draw no focus ring of `ui` either, except around the cursor of `step_sequencer` and `drum_grid`, which a fill cannot show.

## Sign-in page

The package [`signin/`](signin) makes the page the browser shows after a sign-in, in the app's name and theme, with `caps: []` and no window. [How to use it](docs/signin-page.md).

## Controls

The package [`controls/`](controls) has ready controls for Blood's window library in the look of the chosen theme, with `caps: []`. An app gets it with [`ui.sh`](ui.sh), together with `ui` and `theme` ([the guide](docs/window.md)). `blood pkg add` does not work for it.

They include a music player bar, rows of a list of songs, a filter bar, menus, cards, tables, the parts of a window frame, sign-in buttons and the components for apps with an assistant. They only draw and say what the user wants. What happens then stays in the app.

### Movement

[How things move](docs/motion.md) has the rules for every app: six movements with the times of the theme, and what stays still. The controls move by them on their own, except that a pressed button changes its colour and does not shrink, because `ui` has no style for that. `controls.presence`, `controls.movement_enter` and `controls.movement_leave` let the dialogs, messages and bars of your app come and go, and `controls.fading_look` fades all colours when the user changes the theme.

### Sign-in

`controls.sign_in_button` is the "Sign in with …" button for Google, ChatGPT, GitHub and Claude, and there is a dialog that shows how the sign-in goes. Signing in stays in your app. See [the buttons](docs/signin-buttons.md), [the dialog](docs/signin-modal.md) and [what each provider asks for](docs/signin.md). The logos are trademarks of their owners and are not covered by the license of BloodTheme.

### Running card

`controls.running_card` shows something that runs and costs money and stops or starts it:

```blood
let card = controls.RunningCard { state: .Running, name: "Example model", detail: "GPU", value: "0.34", unit: "USD", caption: "this session" }
controls.running_card(mut v, "run", card, controls.RunningWords {}, look, width) { move action => .Run { action } }
```

| Name | Meaning |
|---|---|
| `controls.RunningCard` | what the card shows. `state` is `.Running`, `.Starting` or `.Stopped`; a start has its `progress` from 0 to 1 and the `seconds` it has taken |
| `controls.RunningAction` | what the user wants: `.Stop` or `.Start` |
| `controls.RunningWords` | the names of the states and the button, in English unless you set them |
| `controls.running_announcement` | the text the app passes to `ui.Window.a11y_announce` when the state changes |
| `controls.running_button_id` | the `ui` id of the button |

### Music player bar

Play or pause, what is playing, the time, the progress of the theme and the length.

```blood
let look = controls.Look.of(theme.find(settings.theme), settings.light)
let song = controls.MusicPlayer { state: .Playing, title: s.title.clone(), subtitle: s.artist.clone(), position_ms: s.position, length_ms: s.length }
controls.music_player(mut v, "player", song, controls.PlayerWords {}, look, width) { action => .Player { action } }
```

| Part | What it does |
|---|---|
| `controls.MusicPlayer` | what the bar shows. `state` is `.Idle`, `.Playing`, `.Paused`, `.Waiting`, `.Ended` or `.Failed` |
| `controls.PlayerAction` | what the user wants: `.Play`, `.Pause`, `.Seek { ms }`, `.Title`, `.Subtitle` or `.Fold` |
| `controls.PlayerWords` | the words of the bar, in English unless you set them |
| `controls.Look` | the theme in one mode with its shadows, the face slots of the loaded fonts, and `less_motion` |
| `controls.PLAYER_HEIGHT`, `controls.PLAYER_MIN_WIDTH` | the bar is 72 points high. It is as wide as you say, from 320 points on |

`controls.player_island` draws the same player as an island above the bottom edge. With `MusicPlayer.compact` it is small, with the button and the names, and it grows into the full bar when `compact` goes. With `MusicPlayer.folds` a button at its end sends `.Fold`, and your app decides what `compact` is from then on. The progress stands in the middle of the island, as long as there is room for that. With `MusicPlayer.volume` it has a speaker that turns the sound off and on, and `controls.volume_card` shows a fader above it while the mouse is there. With `MusicPlayer.waves` and a `SoundPulse` that hears the music, waves move around it. `controls.waves_around` draws them around any other box.

`MusicPlayer.marking` puts marks on that island: signs for comments and hearts in a lane over the progress, a spot or a part of the song each, and buttons to comment, to love and to choose what is shown. Your app keeps the marks as `controls.PlayerMark`, and gets `PlayerAction.Mark` when one is pressed or dragged, or when a drag in the lane marks a part. With `PlayerMarks.loudness` the island shows a waveform in the place of the progress.

`controls.comment_card` is the comment that belongs to such a mark: it pops up over the island while its place plays, opens on a press, and grows into the card that changes it.

`controls.rising_hearts` lets hearts leap up from a place and fade, for the moment somebody loves something.

`controls.bloody` draws the mascot Bloody over the window. The app keeps a `controls.Bloody` and tells him what is around him: free places, the pointer and the music. He keeps out of the way, dances, goes wild at a drop of the music, and `say` lets him speak in a bubble. `energy`, `at_drop` and `surprise` say how much of that he does, and `go_wild` shows what a drop does. How he moves is in [docs/motion.md](docs/motion.md#the-mascot).

On a narrow bar "Loading" moves under the title and the two times are left out. A long title or problem is cut with "…".

The button and the progress work with the mouse and the keyboard. A screen reader hears the whole of a cut text, and the time on the progress. On the progress, Left and Right go 5 seconds back and on, Home and End to the start and the end. A key that plays or pauses from anywhere, such as Space, belongs to your app. The waves move when you give the bar a new `position_ms`, so they stand still while nothing plays.

### Fader and level meter

A fader sets one value from 0 to 1, upright or lying (`vertical: false`). A level meter shows a level, its held peak and whether it clipped.

```blood
let gain = controls.Fader { value: s.gain, reset_to: 0.8, shown: s.gain_text.clone() }
controls.fader(mut v, "gain", words.volume, gain, look, 160.0) { value => .Gain { value } }
let out = controls.LevelMeter { level: s.level, peak: s.peak, clipped: s.clipped, shown: s.level_text.clone(), clipped_word: words.clipping }
controls.level_meter(mut v, "out", words.output, out, look, 160.0, 8.0)
```

| Part | What it does |
|---|---|
| `controls.Fader` | the value, where it goes back to, the step of an arrow key and the value in words |
| `controls.LevelMeter` | level and peak from 0 to 1, clipping, where warning and problem start, and `segments` for blocks |

A press beside the handle puts it there, a drag moves it without a jump, a double click goes back to `reset_to`. The wheel works while the pointer is over it. With the keyboard, the arrows move by a step, PageUp and PageDown by ten, Home and End to the ends, Delete and Backspace back to `reset_to`.

The meter only draws. The app holds the peak, decides when clipping is cleared, and maps decibels or other units to the scale.

### List rows

One row per song, or per other thing that can be played: a button that plays, pauses or downloads it, the name, where it comes from, the format, the length, the size, a link and, if the app wants it, a bin.

```blood
controls.media_head(mut v, "head", controls.RowWords {}, look, width)
for ix in 0..songs.len() {
    let s = songs[ix]
    let row = controls.MediaRow { sound: .Missing, title: s.title.clone(), source: .Some(.Generated), source_name: "Generator", length: "2:47", link: true }
    controls.media_row(mut v, "song$ix", row, controls.RowWords {}, look, width) { action => .Song { ix, action } }
}
```

Every row needs a key of its own that stays with its song. Two rows with the same key are one to `ui`.

| Part | What it does |
|---|---|
| `controls.MediaRow` | what a row shows. `sound` is `.Ready`, `.Playing`, `.Paused`, `.Missing`, `.Loading`, `.Failed`, `.Unavailable`, `.Elsewhere` or `.Silent` |
| `controls.RowMark`, `controls.RowFold` | the badge before a title, and the button that folds versions open |
| `controls.RowAction` | what the user wants: `.Play`, `.Pause`, `.Download`, `.Open` (the link, or a sound that plays elsewhere), `.Delete` (the bin), `.Format` to choose the format, `.Fold` and `.Keep` for versions, `.Like` for the heart, `.Comments` for the speech bubble, `.Rate` for a star, `.Edit` for the pencil. `.Wait` is a press on a running download: there is nothing to do |
| `controls.RowWords` | the words of the rows and the column heads, in English unless you set them |
| `controls.media_head`, `controls.media_head_sorted` | the names of the columns; those of the second are buttons that send a `controls.RowColumn` to sort by, and show the `controls.RowSort` of the list |
| `controls.media_sound_id`, `controls.media_format_id`, `controls.media_link_id`, `controls.media_delete_id`, `controls.media_fold_id`, `controls.media_keep_id`, `controls.media_like_id`, `controls.media_comments_id`, `controls.media_fetch_id`, `controls.media_star_id`, `controls.media_edit_id`, `controls.media_head_id` | the `ui` ids of the buttons of a row, for an app that moves the keyboard itself and to place a menu |
| `controls.MEDIA_ROW_HEIGHT`, `controls.MEDIA_ROW_WIDE`, `controls.MEDIA_ROW_MIN_WIDTH` | a row is 56 points high and at least 320 wide. Below 860 it shows only the sign of the source and leaves out the size |
| `controls.MEDIA_ROW_NARROW` | below 520 points, as on a phone, a row has no column heads: the name stands over the source and the second text of the row, then come the length (or the format button) and the link |

Set `RowWords.delete`, such as to `.Some("Delete")`, for a bin at the end of every row. It sends `.Delete`; the row does not delete or ask anything itself.

With `choose_format` the format is a button, for a song that can be had in more than one format. It sends `.Format`, and the app shows the choice with `choice_menu` below. With `warn` the second line shows a problem while the sound itself is fine, such as another format that did not arrive.

The download button is there only while the sound is missing, or to try again after a download failed. A screen reader hears what each button does with the title, the name of the source also where only its sign shows, the length and size by name, and how far a download is. A button with the keyboard is filled. Put the rows into a list of `ui` to scroll them.

#### Versions of a song

A song with more than one version is a row with `fold`. While it is open, the app puts one row with `child` under it for each version. All of this is off unless a row asks for it.

```blood
let song = controls.MediaRow { sound: .Ready, title: s.title.clone(), fold: .Some(controls.RowFold { count: 2, open: true }) }
let second = controls.MediaRow { sound: .Elsewhere, title: s.title.clone(), child: true, mark: .Some(controls.RowMark { text: "B", kind: 1 }), keep: .Some(false), fetch: true }
```

- `mark` is a badge with one or two letters before the title. `kind` picks one of four looks: filled with the accent, filled with the colour of text, an edge in the accent, a quiet fill. The letters tell the badges apart also without colour.
- `fold` shows the number of versions and sends `.Fold`. `keep` is a box that is ticked for the version to keep and sends `.Keep`. The app keeps what is open and what is kept.
- A row with `like` has a heart, filled for `.Some(true)`, and sends `.Like`; the app keeps what is liked. It works with and without versions.
- A row with `comments` has a speech bubble with their number and sends `.Comments`; the app shows and keeps them.
- `.Elsewhere` is a sound that plays somewhere else, such as on a website: its button sends `.Open`. With `fetch` and an empty `format`, a download button stands in the column of the format and sends `.Download`, and `.Wait` while the sound is `.Loading`. Leave `fetch` on when the download is done and fill `format`: the format keeps the keyboard there. Without `fetch` only a format that can be chosen does.
- A screen reader hears the letters of the mark with the title on every button of the row.
- With `RowWords.lead_mark` the badges have a column of their own before the button of the sound, a row without one shows a dash there, and versions are not indented.
- With `rating` a row has five stars, which send `.Rate`. On a version they stand in the place of the title.
- With `RowWords.keep_final` the kept version is a mark and no button: another one is chosen to change it.
- The button that chooses a version stands in the room of its title, so that the columns of versions stand under those of their song.
- `.Silent` is a row without sound: a grey play sign that cannot be pressed. With `edit` a pencil stands in the place of the link and sends `.Edit`.
- A row of a song with versions, or of a version, makes room where its title would get too little, such as with the large controls of X-ray. A narrow one goes without the length, then without the place of a link it does not have, then without its indent and gaps. A wider one goes without the source, then a format that is no button, then the length, then its indent. A row with both `fold` and `keep` is not made for the narrowest widths.

### Filter bar

A search field, menus that each filter by one thing, and switches, for above a list.

```blood
controls.filter_bar(mut v, "filters", filters, words, look, width) { move action => .Filter { action } }
// In the v.stack that holds the whole window, after everything else:
controls.filter_menu(mut v, "menu", filters, words, look, at, window, { move action => .Filter { action } })
```

The bar only draws and says what the user wants. The app keeps the search, what is chosen and which menu is open, filters its list, and draws the open menu over its window.

An app needs a window loop of its own with a `ui.Scene` for the menu:

- **Its place.** `at` is `ui.Scene.rect_of` of `controls.filter_menu_id`, taken after the picture. While it has no width, the menu is not drawn.
- **The keyboard.** The app moves it. Give it to a line (`controls.filter_item_id`) when the menu opens, and back to the button when it closes. Up, Down, Tab and Shift+Tab send `.Step` with the direction, and `ui.Scene.focused` says which line has the keyboard.
- **Long menus.** A menu with more lines than the window has room for scrolls with the mouse wheel. Before the keyboard can get to a line out of sight, the app has to scroll `controls.filter_list_id`, with `scroll_range_of` of the scene and `scroll_by` of its `eph`.

| Part | What it does |
|---|---|
| `controls.Filters` | the search text, the `menus` (`controls.FilterMenu`: a label, options and the chosen one), the `toggles` (`controls.FilterToggle`) and which menu is `open` |
| `controls.FilterAction` | what the user wants: `.Search`, `.Open`, `.Close`, `.Pick`, `.Toggle`, and `.Step` to move the keyboard in an open menu |
| `controls.FilterWords` | the text of the empty search field and the word for "All" |
| `controls.filter_search_id`, `controls.filter_menu_id`, `controls.filter_toggle_id`, `controls.filter_item_id`, `controls.filter_list_id` | the `ui` ids of the parts |

A menu that filters is filled with the accent and shows what is chosen. A switch that is on is filled too and has a check, and a screen reader hears it as checked. The bar is one line where everything fits, otherwise the search field stands above the chips. From `controls.FILTER_NARROW` (520 points) the chips stay in one line and cut their texts where the bar is too narrow. Below it they stand in a grid under the search field, three to a line where every text is whole, else two. The menu opens below its button, or above it where there is more room, and a press beside it or Escape closes it.

### Filter of several values

A search, a button that opens a panel with categories at the left and their values with counts at the right, switches that are signs, a button that starts choosing several rows, and a chip for each chosen value. One search in the panel goes over all categories.

```blood
controls.facet_bar(mut v, "filters", facets, controls.FacetWords {}, look, width) { move action => .Filter { action } }
// In the v.stack that holds the whole window, after everything else:
controls.facet_panel(mut v, "panel", facets, controls.FacetWords {}, look, at, window) { move action => .Filter { action } }
```

The app keeps what is chosen in `controls.Facets`, filters and counts its list, and takes `at` from `ui.Scene.rect_of` of `controls.facet_button_id`. Values of one category are meant as "or", the categories as "and". `controls.facet_shown` and `controls.facet_chips` say which values and chips there are, for the ids (`controls.facet_value_id`, `controls.facet_chip_id` and the other `facet_*_id`) of an app that moves the keyboard: Up, Down, Tab and Shift+Tab in the panel send `.Step`.

### Menu of choices

A few choices at a button, such as the format of a download. One of them can be marked as the one in use.

```blood
// In the v.stack that holds the whole window, after everything else:
let choices = [
    controls.Choice { label: "WAV", on: .Some(true) },
    controls.Choice { label: "Download MP3", on: .Some(false), sign: .Some(.Download) },
]
controls.choice_menu(mut v, "format", "Format", choices, look, at, window) { move action => .Format { action } }
```

It works like the menu of the filter bar above: the app keeps whether it is open, takes `at` from `ui.Scene.rect_of` of the button that opened it and moves the keyboard.

| Part | What it does |
|---|---|
| `controls.Choice` | one line: a `label`, `on` (`.Some(true)` for the one in use, `.Some(false)` for another one, `.None` for a line that is no choice) and a `sign` at its end. With `options` and `chosen` the line has a few names side by side, of which one is in use |
| `controls.ChoiceAction` | what the user wants: `.Pick`, `.Set` for one of the `options`, `.Close`, and `.Step` to move the keyboard |
| `controls.choice_item_id`, `controls.choice_list_id` | the `ui` ids of a line and of the list, as for the filter menu above |

### Tags at the caret

`tag_menu` is a card of tags in groups that opens at the caret of a text field, such as the parts of a song while a "[" is typed. It only draws and says which tag was pressed. The keyboard stays in the field, so the app opens the menu, narrows the tags, moves the mark and takes it.

```blood
// In the `v.stack` that holds the whole window, after everything else:
controls.tag_menu(mut v, "tags", "Tags", groups, marked, look, caret, window) { tag => .TakeTag { tag } }
```

### Profile card

A card about one person or thing: a round badge with initials, the name, a second line, a text of up to three lines, a highlighted line and buttons, such as for the members of a team.

```blood
let card = controls.ProfileCard { name: "Ada Example", subtitle: "Editor", text: s.about.clone(), note: "Early riser", actions: ["Edit"] }
controls.profile_card(mut v, "person$ix", card, look, width) { button => .Person { ix, button } }
```

| Part | What it does |
|---|---|
| `controls.ProfileCard` | what a card shows. On a card with buttons empty parts keep their room, so that cards in a row line up. `badge` colours the badge, and the letters on it are black or white, whichever reads better. `shadow` puts a theme shadow under the card |
| `controls.profile_card_height` | how high every card with buttons is in a look. A card without buttons is as high as its text, and one whose buttons do not fit side by side grows by their rows |
| `controls.profile_action_id` | the `ui` id of a button, for an app that moves the keyboard itself |
| `controls.profile_initials` | the letters on the badge |
| `controls.PROFILE_CARD_MIN_WIDTH`, `controls.PROFILE_BADGE` | a card is at least 240 points wide, the badge is 44 across |

The buttons send their place in `actions`. They work with the mouse and the keyboard, and a screen reader hears the name with them ("Edit: Ada Example") and gets a cut text in full. A button with the keyboard is filled.

### Window frame

The parts of a window frame that the app draws itself: the title at the head of the left side area, and a bar with the window buttons and with the buttons that show and hide the side areas. Each column of the window reaches to the top. While the right side area is open, the window buttons stand at its head.

```blood
controls.window_title(mut v, "title", "BloodExample", look, 200.0)
let bar = controls.WindowBar { left: .Some(s.left), right: .Some(s.right), buttons: !s.right }
controls.window_bar(mut v, "bar", bar, controls.WindowWords {}, look, width) { move action => .Window { action } }
```

| Part | What it does |
|---|---|
| `controls.WindowBar` | what one bar shows: `menu` (the button of the window menu), `left` and `right` (the buttons for the side areas, `.Some(true)` while open), `buttons`, `maximized`, `active` and a `title`, the app name, set in the middle of the bar. Leave `buttons` out on macOS, where the system draws its own |
| `controls.WindowAction` | what the user wants: `.ToggleLeft`, `.ToggleRight`, `.Drag` (the empty part of the bar is dragged), `.Minimize`, `.Maximize`, `.Close` or `.Menu` |
| `controls.WindowWords` | the names a screen reader says, in English unless you set them |
| `controls.WINDOW_BAR_HEIGHT`, `controls.WINDOW_BUTTON_WIDTH` | a bar is 32 points high, a window button 46 wide |

### Window menu

One panel with a search on top, the groups on the left and the entries of the chosen one on the right. The button that opens it is `WindowBar.menu`.

```blood
// In the `v.stack` that holds the whole window, after everything else:
if s.menu_open {
    controls.window_menu(mut v, "menu", groups(s), s.menu, controls.MenuWords {}, look, at, window) { move action => .Menu { action } }
}
```

| Part | What it does |
|---|---|
| `controls.MenuGroup`, `controls.MenuItem` | a name and its entries. An entry has a `label`, the `keys` that do the same (only shown), `divided` for a line above it, `unfolded` for one that unfolds more entries, and `child` for those |
| `controls.WindowMenu` | the chosen group, the searched text and the marked line. The app keeps it, starts with a new one when the menu opens, and hands every action to `update`, which returns the `controls.MenuPick` of the chosen entry |
| `controls.MenuAction` | what the user wants. On `.Close` the app closes the menu |
| `controls.window_menu_field_id` | the search: give it the keyboard when the menu opens, and give it back to the button when it closes |
| `controls.window_menu_lines` | the entries on the right, as `update` counts them |
| `controls.MenuWords` | the search field and what is said when nothing is found, in English unless you set them |

`at` is `ui.Scene.rect_of` of `controls.window_button_id(scope, key, .Menu)`. With the keyboard, Up and Down mark an entry, Enter picks it, Tab changes the group and Escape closes.

### Window tabs

The bar in the middle can carry tabs that switch between places, such as workspaces, each with a name, a dot for its state and a short value, and a button that adds one:

```blood
let tabs = controls.WindowTabs { list: [controls.WindowTab { name: "Alpha", state: .Running, value: "2 USD/h" }], chosen: s.chosen }
controls.window_tab_bar(mut v, "bar", bar, tabs, controls.WindowWords {}, controls.WindowTabWords {}, look, width, { move action => .Window { action } }) { move action => .Tab { action } }
```

| Part | What it does |
|---|---|
| `controls.WindowTabs`, `controls.WindowTab` | the tabs, which one is `chosen`, and whether there is a button to `add` one. A tab has a `name`, a `state` (`.Running`, `.Idle`, `.Waiting` or `.Failed`) and a `value` that may be empty |
| `controls.WindowTabAction` | what the user wants: `.Choose { at }` or `.Add` |
| `controls.WindowTabWords` | what a screen reader says for the states, the button and the arrows, in English unless you set them |
| `controls.window_title_tall`, `WindowBar.tall` | a bar with tabs is 52 points high: these make the other columns as high |
| `controls.window_tab` | one tab alone |
| `controls.window_tab_id`, `controls.window_tab_add_id` | the `ui` ids of a tab and of the button |

Long names shrink and are cut, and a value that would leave no room for the name is not shown. When the tabs cannot all be 72 points wide, they are split into pages: the page with the chosen tab is shown between two arrows that choose into the next one. A `title` is only drawn while the part between the buttons is at least 480 points wide.

To take the system's frame away, call `sh.frame(.Own)` on the `ui.Window` after opening it. Then answer `.Drag` with `sh.frame(.Move)`, `.Minimize` with `sh.frame(.Minimize)`, `.Maximize` with `sh.frame(.ToggleMaximize)`, close your window on `.Close`, and set `maximized` from `sh.frame(.IsMaximized)`. The outer 6 points of the window then resize it.

This works on Linux (Wayland and X11), Windows and macOS. On macOS the system keeps its three buttons at the top left, so pass `buttons: false`, and give the bar in the top left corner `system: true` (use a `window_bar` with a `title` there, not `window_title`). Draw the bar only where `sh.frame(.Own)` returned `true`, or without buttons. A double click on the empty part of the bar maximizes or restores, through `.Move`. On Linux there is also no shadow around an own frame and the pointer does not change at the edges. On Windows the maximize button does not offer the snap layouts.

### Cards, rows and buttons

The parts of a page in an app window. All take every colour, size and corner from the theme.

| Name | What it is |
| --- | --- |
| `controls.card` | a card `width` points wide around the parts the app draws in it, which get `controls.card_inside` points of width |
| `controls.list_row` | a line of a list in a card: a sign in a tile, a name, a quieter line and a state at the end (`controls.ListRow`, with a `controls.Tone` for the state) |
| `controls.pick_row` | a row of a list to choose several of something: a box, a picture, a name and a word at the end (`controls.PickItem`) |
| `controls.caption` | the word above a card, a heading for a screen reader |
| `controls.empty_card` | the card in the place of a list that has nothing in it yet |
| `controls.button` | a button with a word, filled with the accent if it is the main one; `controls.button_id` is its `ui` id |

A row only shows. The app draws the buttons that act on it.

```blood
controls.caption(mut v, "caption", "Accounts", look)
if accounts.is_empty() {
    controls.empty_card(mut v, "accounts", "No account yet.", look, width)
} else {
    controls.card(mut v, "accounts", look, width) { mut v =>
        for i in 0..accounts.len() { controls.list_row(mut v, i, accounts[i].clone(), look, controls.card_inside(width, look)) }
    }
}
controls.button(mut v, "add", "Add account", true, look, width, .Add)
```

### Signs

`controls.icon` draws the signs of the controls: play, pause, play again, download, link, a menu that opens, a chosen line, a bin, a heart (`.Heart`, and `.HeartFull` for a liked thing), a speech bubble (`.Comment`), the places of an app (`.Home`, `.Key`, `.Drop`, `.Apps`, `.Plug`, `.Gear`) and the three sources `.Generated` (a spark), `.Sequencer` (a grid of steps) and `.File` (a sheet with a note). For folding and for the tracks of a timeline there are `.Right`, `.Drum`, `.Note`, `.Keys`, `.Microphone`, `.Wave`, `.Layers` and `.Curve`.

### Loading, thinking and answers

For apps with an assistant, after the components of [Beautiful UI](https://www.beautifului.dev/) ([reference repository](https://github.com/slev12397/beautiful-ui), MIT, © 2026 Shane Levine, see [the licence](controls/beautiful_ui_LICENSE-MIT.txt)). All only draw: the app keeps the state. [How they compare](docs/beautiful-ui.md).

Their cards cast the theme's card shadow and their buttons are pills. Cards that appear later fade in, unless `Look.less_motion` is set.

| Name | What it is |
| --- | --- |
| `controls.loading` | a moving sign (`controls.LoadingStyle`: `.Grid`, `.Dots` or `.Orbit`), what happens, and the time so far |
| `controls.thinking` | one line that opens into the steps (`controls.ThinkingStep` with `.Done`, `.Active`, `.Waiting` or `.Note`), with the lines a step `added` and `removed` |
| `controls.streaming_text` | an answer in passages (`controls.Passage`) with source chips; after it arrived, small buttons to copy, answer again and rate, a list of the sources (`sources_open`, flipped on `.Sources`) and follow-up questions |
| `controls.ThinkingWords`, `controls.AnswerWords` | the words, in English unless you set them |

The moving signs move by themselves and stand still with `Look.less_motion`.

### Small parts

| Name | What it is |
| --- | --- |
| `controls.token_chip`, `controls.value_pill`, `controls.status_pill`, `controls.entity_chip` | a code token, a value, a state and a name inside a text. `controls.Tone` is `.Neutral`, `.Ok`, `.Warn`, `.Bad` or `.Accent` |
| `controls.toggle_switch` | a switch that turns one setting on or off |
| `controls.segmented` | a few choices in one track, with a thumb that slides to the chosen one |
| `controls.option_tiles` | one choice from a grid of tiles with a title and two short lines, which wraps by the width it gets; a tile that does not fit says why (`controls.Tile.unfit`) |
| `controls.colour_swatches` | one colour from a row of round samples, each with a name for screen readers; the ring marks the chosen one |
| `controls.order_list` | rows whose order the user sets, such as the songs of a record: a handle to drag or to move with Up and Down, number, title, a second text, a length and a button that takes the row out |
| `controls.star_rating` | five stars that rate something, such as a version of a song; a press on the last given star takes the rating away |
| `controls.progress_ring` | a small ring with a short text in it |
| `controls.progress_bar` | a bar that shows how far something is, or that something runs without a known end |
| `controls.knob` | a rotary knob for a value in a range, with its name and value in text |
| `controls.bar_chart` | a row of bars with a label under each and one marked, such as costs per day; Enter, the arrows, Home, End or a press read a bar (`controls.BarChart`, `controls.ChartBar`) |
| `controls.text_row` | a label on the left and its value on the right |
| `controls.step_row`, `controls.step_levels` | a row of 16, 32 or 64 steps that are on or off, in groups of four, and a strip with the strength of each |

A knob turns by dragging up or right, with the scroll wheel and with the arrow keys; Shift takes fine steps, PageUp and PageDown ten steps, Home and End go to the ends, and a double click returns to the default. A press from a screen reader or Enter takes one step up. The app holds the `controls.Knob`, hands it every action and writes the text of the value:

```blood
controls.knob(mut v, "pan", s.pan, "Pan", "$at %", look, 34.0) { action => .Pan { action } }
// where the message arrives:
s.pan.apply(action)
```

A press switches a step and a drag does the same to every step it crosses; in the strip it draws the strengths. A row is one stop for the keyboard: Left, Right, Home and End move along it and Enter or Space switches the step; in the strip Up, Down, PageUp and PageDown change the strength. The app holds one `controls.Steps` per row, draws what it likes beside each row and passes the words for screen readers (`controls.StepWords`). An app that takes a row or the strip off the screen while it may be dragged gives it `.Release`, because the end of the drag then never arrives:

```blood
controls.step_row(mut v, "kick", "Kick", s.kick, words, look, 640.0) { action => .Kick { action } }
controls.step_levels(mut v, "strength", "Strength of Kick", s.kick, words, look, 640.0, 120.0) { action => .Kick { action } }
// where the message arrives:
s.kick.apply(action)
```

### Approvals and questions

| Name | What it is |
| --- | --- |
| `controls.question_card` | a question with choices, a field for something else, skip and continue one or several (`multi`), and a line once the answers are `sent` (`controls.Question`) |
| `controls.request_card` | a request for permission: why it is asked, waiting with the time left, sending, expired, timed out, failed, or folded to one line with "Undo" once approved or declined (`controls.Request`) |
| `controls.agent_ask` | one ask at a time with its evidence, with an edge for each of up to two that wait; it folds to a pill and shows when it is busy, done or empty (`controls.AgentAsk`) |
| `controls.recommendation_card` | a suggestion, also with names and values set off (`controls.TipPart`), its confidence, a button that says "Accepted" once taken and other options (`controls.Recommendation`) |

Each sends what the user wants (`controls.QuestionAction` and so on) and has words that an app in another language sets (`controls.QuestionWords` and so on).

### The work of an assistant

| Name | What it is |
| --- | --- |
| `controls.tool_chips` | the tools used, one line each, under a line that opens and closes; a call opens to its `detail` and shows changed lines (`controls.ToolCall`) |
| `controls.task_rows` | tasks that wait, run, are done or failed, each a capsule that opens to its details, with a button to try again (`controls.TaskRow`, `controls.TaskDetail`) |
| `controls.task_plan` | a plan to approve, which then shows how it runs, how long, and may ask before it goes on; a finished one folds (`controls.TaskPlan`) |
| `controls.code_block` | code with line numbers, added and removed lines with their count, and a button to copy that says "Copied" (`controls.CodeBlock`) |

### Chat and input

| Name | What it is |
| --- | --- |
| `controls.chat` | a card with tabs, buttons in its head and the messages, the user's on the right and replies with a heading (`controls.Chat`, `controls.ChatButton`) |
| `controls.prompt_bar` | the field to ask, with suggestions, attachment chips, a button to attach, model, dictation, send and stop (`controls.Prompt`) |
| `controls.context_cards` | pieces of looked-up knowledge with their number and sources (`controls.ContextChunk`, `controls.ContextWords`) |
| `controls.selection_actions` | a floating bar for a marked text: a field to describe an edit, the actions, busy, and keep or discard (`controls.SelectionBar`, `controls.SelectionAction`, `controls.SelectionWords`) |

### Navigation, search and tables

| Name | What it is |
| --- | --- |
| `controls.sidebar_nav` | the places at the side in groups, with signs and counts, which folds; a line to search, a button at the foot and an account line if wanted (`controls.NavGroup`, `controls.NavWords`) |
| `controls.side_handle` | the edge of a side bar that the mouse drags wider or narrower, left or right; dragged shut, the bar folds (`controls.SideLimits`, `controls.side_size`) |
| `controls.faded_text` | one line that fades out where it is too long |
| `controls.search_palette` | a search field with a button that empties it, and the found lines under their groups, moved with Up and Down (`controls.SearchResult`) |
| `controls.filter_table` | filter chips with counts and a table with sortable columns and status pills, as cards where it gets narrow (`controls.DataTable`) |

In a window that draws its own frame, `sidebar_nav` takes the height that is left, `height`. Under a bar across the window, that is the window's height less the bar's. With the app name at the head of the side column, draw `controls.window_title_tall` above it in a column filled with `palette.side`, and pass `""` as the name and `NavWords { fold: "" }`, so that the navigation has no head of its own. The [doc comment of the file](controls/sidebar_nav.blood) shows the code.

### Tables

| Name | What it is |
| --- | --- |
| `controls.records_table` | records with columns, tags, strength, sorting, selection of one or all, and a count (`controls.Record`) |
| `controls.diff_table` | proposed changes as a table with groups and tints; rows can be left out, then apply or discard (`controls.DiffRow`) |

### Insights and flows

| Name | What it is |
| --- | --- |
| `controls.insight_cards` | one finding at a time with a pager: number, change, one or two courses, shares (`controls.InsightShare`) and a suggestion (`controls.Insight`, `controls.InsightAct`) |
| `controls.flowchart` | the steps of an automation on a dotted ground, joined by curves, with kinds, signs and branches (`controls.FlowStep`) |
| `controls.automation_sentence` | a rule as a sentence that wraps, whose parts are buttons (`controls.SentencePart`) |
| `controls.automation_switch` | the switch that turns the rule on |

### Assistant and setup

| Name | What it is |
| --- | --- |
| `controls.agent_screen` | what an assistant is doing, as a picture or a log, with take over and stop (`controls.AgentScreen`) |
| `controls.agent_avatar` | a picture made from a name, with its state; `agent_avatar_sized` takes a size (`controls.AvatarState`) |
| `controls.credential_setup` | connecting a service with a key, which is never drawn: only its masked ending (`controls.Credential`) |
| `controls.fine_tune_card` | settings as choices or numbers to drag or step, marked once edited, apply and reset (`controls.Tuning`) |

### Waveform

A sound drawn as a waveform, with a selection, numbered cut marks and fade handles at both ends. The app keeps the sound and what is chosen, and builds the `controls.Peaks` of a sound once, when it loads it, so that a long sound is as quick to draw as a short one.

```blood
s.peaks = controls.Peaks.of(s.amplitudes)
let sound = controls.Waveform { length_ms: s.length_ms, selection: s.selection, marks: s.marks.clone() }
controls.waveform(mut v, "sound", sound, s.peaks, controls.WaveWords {}, look, width, 240.0) { action => .Sound { action } }
```

| Part | What it does |
|---|---|
| `controls.Waveform` | what is shown. `view` is the part to show, `selection` and `frame` are a `controls.Span`, `cursor_ms`, `marks`, `fade_in_ms`, `fade_out_ms`, the colour of the bars, and `can_select`, `can_mark` and `can_fade` |
| `controls.Peaks` | the loudness of a sound, built with `controls.Peaks.of` from amplitudes from -1 to 1 |
| `controls.WaveAction` | what the user wants: `.Point`, `.Select`, `.AddMark`, `.MoveMark`, `.RemoveMark`, `.FadeIn` or `.FadeOut`, with times in milliseconds |
| `controls.WaveWords` | the words a screen reader hears and the text without a sound, in English unless you set them |
| `controls.WAVEFORM_MIN_WIDTH`, `controls.WAVEFORM_MIN_HEIGHT` | it is as wide and high as you say, from 320 by 80 points on |

With the mouse, a press on the wave moves the cursor, a drag selects, a double click adds a cut mark or removes the one under it, and marks, fade handles and the lower ends of the selection edges can be dragged. With the keyboard, Left and Right move what has it, ten times as far with Shift on a mark, an edge or a fade handle. On the wave, Home and End go to the start and the end, Shift with Left or Right selects, Escape drops the selection and Enter cuts. On a mark, Enter points at it and Delete or Backspace removes it. On a fade handle, Home and End set the shortest and the longest fade. Handles are moved no further than what is shown. Space is never taken, so it stays free for play and pause. A screen reader hears the name of every part and its time.

`.MoveMark` names a mark by its place in `marks` for the whole drag, so do not reorder `marks`, for example to keep them sorted, while one is dragged.

For an overview above a zoomed view, draw a second waveform of the same peaks with `frame` set to the zoomed part and `can_select`, `can_mark` and `can_fade` off. A press or a drag on it gives `.Point`, and the app moves the zoomed view there.

### Value curve

A value that changes over time, such as a volume, as a curve through points that can be added, moved and removed. The app keeps the points; `apply` does what an action asks for.

```blood
controls.value_curve(mut v, "volume", s.volume, controls.CurveWords {}, look, width, 72.0) { action => .Volume { action } }
// in the update:
.Volume { action } => s.volume.apply(action),
```

| Part | What it does |
|---|---|
| `controls.ValueCurve` | what is shown: the `points` in the order of their time, the `length` of the time, the `view`, the `cursor`, `min`, `max` and `rest`, the grid `step`, `value_step`, the `label`, `cursor_text`, the colour of the line and `can_edit` |
| `controls.CurvePoint` | a time `at`, a `value` and the `text` a screen reader says about it |
| `controls.CurveAction` | what the user wants: `.Point`, `.Add`, `.Move` or `.Remove` |
| `controls.CurveView` | the part of the time to show |
| `controls.CurveWords` | the words a screen reader hears and the text without a time, in English unless you set them |
| `controls.CURVE_MIN_WIDTH`, `controls.CURVE_MIN_HEIGHT` | it is as wide and high as you say, from 160 by 56 points on |
| `controls.CURVE_EDGE` | the points kept free left and right of the time shown, so that a point at an end can be taken hold of |

Times are whole numbers in any unit of yours. To follow the zoom and scroll of a ruler above the curve, give both the same `view`, and let the ruler start and end `controls.CURVE_EDGE` points inside the curve. The curve has no ground of its own, so it can lie in a lane of your app.

With the mouse, a press on the field moves the cursor, a double click adds a point or removes the one under it, and points are dragged. With the keyboard on the field, Left and Right move the cursor, Home and End go to the start and the end, and Enter adds a point to the line at the cursor. On a point, Left and Right move it in time and Up and Down change its value, ten times as far with Shift, Home and End give it the lowest and the highest value, Enter moves the cursor to it and Delete or Backspace removes it. A point never passes its neighbours or leaves the view. `apply` empties `cursor_text` when the cursor or a point changes and gives a new or moved point no `text`, so set your own again after it. Space is never taken. A screen reader hears the name of every part and its text. Handles are drawn for up to 200 points in the view.

### Piano roll

Notes on a grid of pitches and time, with a strip below for the strength of each note. The app keeps a `controls.PianoRoll`, hands it every action of the control and reads the notes from it. Only what is in sight is drawn, and notes too short to tell apart only once, so a roll with very many notes stays quick.

```blood
let keys = [controls.RollKey { pitch: 61, name: "C#4" }, controls.RollKey { pitch: 60, name: "C4", marked: true }]
s.roll = controls.PianoRoll { keys, length: 1536, snap: 24, beat: 96, bar: 384 }
controls.piano_roll(mut v, "notes", s.roll, controls.RollWords {}, look, width, 480.0) { action => .Roll { action } }
// and where the message arrives:
s.roll.apply(action)
```

| Part | What it does |
|---|---|
| `controls.PianoRoll` | the notes and what is seen of them. `keys` are the rows from the top, `length`, `snap`, `beat` and `bar` count in ticks, `view_from`, `view_length` and `top` say what is shown, `tool` what a press on empty ground does, `colour` the colour of the notes |
| `controls.Note` | `pitch`, `start` and `length` in ticks, `strength` from 0 to 1, and `selected` |
| `controls.RollKey` | one row: `pitch`, `name` and whether it is `marked` |
| `controls.RollTool` | `.Draw` or `.Select` |
| `controls.RollAction` | what the user wants, for `PianoRoll.apply` |
| `controls.RollWords` | the words a screen reader hears and the name of the strip, in English unless you set them |
| `controls.PIANO_ROLL_MIN_WIDTH`, `controls.PIANO_ROLL_MIN_HEIGHT` | it is as wide as you say and shows as many whole rows as fit the height, from 320 by 240 points on |

With the mouse, a press on empty ground draws a note, longer when pulled to the right. With the select tool it pulls a frame around notes instead. A press on a note selects it, with Shift besides the others. Pulling a note moves the selected ones, pulling its right end stretches them, and a double click or the right button removes. Pulling over the strip sets strengths, of the selected notes only when it starts at one of them. The wheel scrolls, with Shift along the time.

With the keyboard on the grid, the arrows, Home, End, Page Up and Page Down move a cursor. Enter adds a note there or selects the one there, and with Shift selects besides the others. Ctrl or Cmd with A selects all, Escape drops that, Delete or Backspace removes. Alt with the arrows moves the selected notes, Shift with Left or Right makes them shorter or longer. Where nothing is selected, these act on the note at the cursor. On the strip, Left and Right go from note to note and Up, Down, Page Up, Page Down, Home and End set the strength of that note, and of all selected ones if it is one of them. Space is never taken, so it stays free for play and pause. A screen reader hears the row, the time as bar, beat and step, and the note there.

Notes on a pitch without a row, such as when only the notes of a key are shown, are not drawn and no edit changes them.

### Timeline

Tracks in coloured groups that fold, with clips on them along a ruler with named sections and a playhead. The app keeps a `controls.Timeline`, hands it every action of the control and reads the tracks and clips from it. Only what is in sight is drawn, and clips too narrow to tell apart only once, so a large project stays quick.

```blood
s.timeline = controls.Timeline {
    groups: [controls.TimelineGroup { id: 1, name: "Rhythm", icon: .Some(.Drum), colour: .Some(0xff6b78) }],
    tracks: [controls.TimelineTrack { id: 1, name: "Kick", group: .Some(1) }],
    clips: [controls.TimelineClip { id: 1, track: 1, start: 0, length: 64, name: "Verse beat" }],
    length: 512, snap: 4, beat: 4, bar: 16,
}
controls.timeline(mut v, "arrange", s.timeline, controls.TimelineWords {}, look, width, 480.0) { action => .Arrange { action } }
// and where the message arrives:
s.timeline.apply(action)
```

| Part | What it does |
|---|---|
| `controls.Timeline` | the tracks, groups, clips and `sections`, and what is seen of them. `length`, `snap`, `beat` and `bar` count in ticks, `view_from`, `view_length` and `top` say what is shown, `playhead` where the play position is, `tool` what a press does |
| `controls.TimelineTrack` | `id`, `name`, `group`, `icon`, `colour`, `muted`, `solo`, `level`, `peak`, `clipped`, and `lanes` that are `folded` away or not |
| `controls.TimelineGroup` | `id`, `name`, `icon`, `colour` and whether it is `folded`. Its tracks follow each other in `tracks` |
| `controls.TimelineClip` | `id`, `track`, `start`, `length`, `name`, `content`, `offset`, `fade_in`, `fade_out` and `selected` |
| `controls.TimelineContent` | what is pictured in a clip: `.Empty`, `.Notes` from a `controls.TimelinePattern` of `controls.TimelineDash`, or `.Sound` from a `controls.TimelineSound` with its `controls.Peaks`. Clips can share both |
| `controls.TimelineLane` | a `controls.ValueCurve` over time that folds out below its track |
| `controls.TimelineSection` | a named part of the time, with `start` and `length` |
| `controls.TimelineTool` | `.Select`, `.Cut` or `.Draw` |
| `controls.TimelineAction` | what the user wants, for `Timeline.apply`. `.Open` asks the app to open a clip |
| `controls.TimelineWords` | the words a screen reader hears, the letters on the two switches and the text without tracks, in English unless you set them |
| `controls.timeline_slots` | where there is room beside the unfolded lanes, for controls of the app such as a fader or a list of effects |
| `controls.TIMELINE_MIN_WIDTH`, `controls.TIMELINE_MIN_HEIGHT` | it is as wide and high as you say, from 320 by 240 points on |
| `controls.TIMELINE_EDGE` | the points kept free left and right of the time shown, the same as `controls.CURVE_EDGE` |

The colour of a track is `0xRRGGBB`; without one it is that of its group, and else the accent of the theme. The toolbar, such as the choice of the tool and of the grid, is the app's: set `tool` and `snap`.

With the mouse, a press selects a clip, with Shift besides the others, and pulling it moves the selected clips in time and to other tracks. Pulling at an end trims, and pulling a dot in a top corner sets how long the clip fades. With `.Cut` a press splits a clip, with `.Draw` a press on empty ground makes one, longer when pulled. A double click opens a clip. A press or pull on the ruler moves the playhead. The wheel scrolls the rows, with Shift along the time, and with Ctrl or Cmd it zooms.

With the keyboard on the tracks, the arrows, Home, End, Page Up and Page Down move a cursor. Where groups or lanes lie between what is in sight and the next track, or there is no track further on, Up, Down, Page Up and Page Down first scroll the rows on, so that the Tab key reaches every one of them. Enter does there what the tool does, with Shift it selects besides the others, with Ctrl or Cmd it opens the clip. Ctrl or Cmd with A selects all, Escape drops that, Delete or Backspace removes. Alt with the arrows moves the selected clips, Shift with Left or Right moves their end, Alt and Shift their start. Ctrl or Cmd with Left or Right sets the fade in, with Shift besides that the fade out. Plus and minus zoom. Where nothing is selected, these act on the clip at the cursor. On the ruler, Left and Right move the playhead by a beat, Page Up and Page Down by a section, Home and End to the start and the end. Space is never taken, so it stays free for play and pause. A screen reader hears the track, the time as bar, beat and step, and the clip there.

Nothing the user does changes clips of tracks that are not in sight, such as those of a folded group.

## With Blood's window library

The package holds only values and does not depend on `ui`. [`example/`](example/example.blood) shows how to turn a palette into a `ui.Style` for a button, a panel and a text:

```blood
let p = theme.find(settings.theme).dark
ui.Style { bg: .Some(ui.Color.from_rgb(p.accent, 1.0)), color: .Some(ui.Color.from_rgb(p.on_accent, 1.0)), radius: p.radius.to_f32() }
```

## Without Blood

[`stylesheet/themes.css`](stylesheet/themes.css) has the same values as CSS custom properties, such as `--bg` and `--accent-text`. Copy it together with `theme/fonts/` and keep the two folders where they are next to each other, because the file loads its fonts from `../theme/fonts/`. Set `data-theme="<id>"` and `data-mode="dark"` or `"light"` on the root element. Without them a page gets Vein in light mode.

```css
body { background: var(--bg); color: var(--text); font: var(--text-body)/var(--line-height) var(--font-text); }
h1 { font: var(--heading-weight) var(--text-h1) var(--font-heading); }
```

## Add it to an app

You need the Blood version that this package is built and tested with: `toolchain` in the `workspace.blood` of the commit you take. That is 0.0.30 for v0.4.0. Name the full commit of the [release](https://github.com/BloodApps/BloodTheme/releases) you want. In the folder of your app's `package.blood`:

```sh
blood pkg add https://github.com/BloodApps/BloodTheme.git --rev <full commit SHA> --path theme
```

`--path theme` is required, because the package is in that folder. The command adds the dependency to `package.blood` and pins it in `package.lock`. No `Grant` is needed. `git ls-remote https://github.com/BloodApps/BloodTheme.git 'refs/tags/v0.4.0^{}' refs/tags/v0.4.0` prints the commit of v0.4.0: take the line that ends in `^{}` if there is one. Then call it:

```blood
let themes = theme.all()                 // for the settings
let palette = theme.find("oxygen").light // the chosen one
let accent = theme.hex(palette.accent)   // "#0b62a8"
```

## The window library

This repository also hands out Blood's window library `ui` to apps, with a patch for text and input methods on Linux. An app gets `ui` and `theme` with [`ui.sh`](ui.sh). [The guide](docs/window.md) says what an app has to do and what `ui` cannot do yet. An app that only needs the colours does not need it.

## Work on it

```sh
./check.sh
```

This installs the pinned Blood compiler into `build/` and runs all checks. [CONTRIBUTING.md](CONTRIBUTING.md) says what you need and how changes get in.

## License

[MIT](LICENSE). The fonts in `theme/fonts/` are not: each has its own SIL Open Font License next to it. `ui.sh`, `ui-patch/` and parts of `window-test/` come from BloodRunner, and parts of the patch from `ui`; the notices are in [`ui-patch/`](ui-patch).
