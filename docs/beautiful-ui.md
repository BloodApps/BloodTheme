# Beautiful UI reference vs BloodTheme controls (issue BloodApps/BloodTheme #111)

Method: code reading only. Nothing was built or run, `bash check.sh` was not run, no window or screenshot was looked at. No file in either repository was changed. The design-systems skill was used. `ui-ux-pro-max`, which the issue names, is not installed here.

Paths: `R/` = `https://github.com/slev12397/beautiful-ui: components/`, `C/` = `controls/`. "Lib" = Blood `ui` source read from `the Blood package cache/`. It may differ from the copy patched by `ui-patch/`. `bloodtheme/build/` holds the compiler and guide, not the library source.

Themes, colours and font are BloodTheme's own decisions and are not listed as differences.

## Result

| | matches | differs | missing | total |
|---|---|---|---|---|
| Atoms | 0 | 4 | 8 | 12 |
| Primitives | 0 | 27 | 1 | 28 |
| All | 0 | 31 | 9 | 40 |

Review verdict in the sense of `agents/blood-ui-expert.md`: block. Reasons: no control matches; cards have no shadow; disabled, loading and success states are absent or hidden in several places.

## Findings that affect many components (F)

| Id | Reference | BloodTheme | Lib can draw it | Fix |
|---|---|---|---|---|
| F1 elevation | shadow-hairline/btn/card/raised/overlay = 1px ring + soft shadow (`app/globals.css:65-69,108-119`) | `card_style` has only a border, and only if `card_line` (`C/card_parts.blood:11-19`); `Look` carries no shadows (`C/look.blood:5-18`); only menu, profile card and sign-in modal have one (`C/choice_menu.blood:127`, `C/profile_card.blood:102`, `C/sign_in_modal.blood:202`) | yes: `shadow_blur/dy/alpha`, one black shadow, ring = `border` | add `theme.Shadows` to `Look`, set card shadow in `card_style`; medium |
| F2 buttons | pill; heights xs 28, sm 27, md about 32; px 10/12/16; variants primary, secondary, ghost, accent, success, quiet; disabled 50% (`R/atoms/Button.tsx:13-33`) | radius 10, height `control_height` 36, px 12, two variants, no disabled style (`C/card_parts.blood:38-64`) | yes: `corners: Capsule`, `opacity` | pill, small size, quiet/ghost/success, disabled; medium |
| F3 press and motion | `active:scale-[0.96]`, 150 ms, fade-up/pop-in, height folds (`R/atoms/Button.tsx:15-16`) | no control uses `design.motion` (`press_scale`, `open_ms`, ... declared `theme/theme.blood:115,195`); no hit for transition/animate/fade_enter/spring in `controls/` | partly: `transition`, `animate`, `fade_enter`, `enter_dy`, `spring` exist. No press-scale style field found; static `scale` exists (`style.blood`), pressed-state query not found, so press scale is unverified | colour transitions and enter fades in shared styles; medium |
| F4 radius and row height | chip 6, control 8, card 10, window 14 (`app/globals.css:161-164`); dense rows 27-32 | corners 6/10/14 and `control_height` 36 (`theme/theme.blood:326,329`), rows use 36 | yes | these are design values. Recommendation: keep 36 as the hit target and the theme corners, and record this as "explained"; small (text only) |

In the per-component rows, F1-F4 apply and are not repeated.

## Table: atoms

| Reference (file:line) | Counterpart (file:line) | State |
|---|---|---|
| Button `R/atoms/Button.tsx:13` | card_button `C/card_parts.blood:38`, flat_button `C/flat_button.blood:25` | differs |
| Chip `R/atoms/Chip.tsx:11` | none (the source chip face `C/flat_button.blood:60-65` is private and only a source label) | missing |
| EntityChip `R/atoms/EntityChip.tsx:39` | none | missing |
| ProgressRing `R/atoms/ProgressRing.tsx:6` | none (orbit sign `C/loading.blood:77` is not a value ring) | missing |
| SegmentedControl `R/atoms/SegmentedControl.tsx:18` | card_tab `C/card_parts.blood:110` | differs |
| Shimmer `R/atoms/Shimmer.tsx:1` | none | missing |
| StatusPill `R/atoms/StatusPill.tsx:4` | none | missing |
| StreamText `R/atoms/StreamText.tsx:39` | caret `C/streaming_text.blood:174` | differs |
| Switch `R/atoms/Switch.tsx:18` | none in `controls/` (Lib `kit/switch.blood:84`) | missing |
| TextRow `R/atoms/TextRow.tsx:15` | none | missing |
| ToolLogo `R/atoms/ToolLogo.tsx:5,90` | brand_logo `C/brand_logo.blood:134-155` | differs |
| ValuePill `R/atoms/ValuePill.tsx:3` | none | missing |

## Table: primitives

| Reference (file:line of component) | Counterpart (file:line) | State |
|---|---|---|
| AgentAsk `R/primitives/AgentAsk.tsx:186` | agent_ask `C/agent_ask.blood:42` | differs |
| AgentAvatar `R/primitives/AgentAvatar.tsx:506` | agent_avatar `C/agent_avatar.blood:30` | differs |
| AgentScreen `R/primitives/AgentScreen.tsx:182` | agent_screen `C/agent_screen.blood:41` | differs |
| ApprovalCard `R/primitives/ApprovalCard.tsx:142` | question_card `C/question_card.blood:61` | differs |
| ApprovalExpired `R/primitives/ApprovalExpired.tsx:104` | request_card `C/request_card.blood:59` | differs |
| AutomationSentence `R/primitives/AutomationSentence.tsx:357` | automation_sentence `C/automation_sentence.blood:26` | differs |
| ChatComposer `R/primitives/ChatComposer.tsx:84` | chat `C/chat.blood:49` | differs |
| CodeBlock `R/primitives/CodeBlock.tsx:134` | code_block `C/code_block.blood:34` | differs |
| ContextCards `R/primitives/ContextCards.tsx:48` | context_cards `C/context_cards.blood:28` | differs |
| CredentialSetup `R/primitives/CredentialSetup.tsx:88` | credential_setup `C/credential_setup.blood:54` | differs |
| DiffTable `R/primitives/DiffTable.tsx:63` | diff_table `C/diff_table.blood:48` | differs |
| FilterTable `R/primitives/FilterTable.tsx:43` | filter_table `C/data_table.blood:55` | differs |
| FineTuneCard `R/primitives/FineTuneCard.tsx:169` | fine_tune_card `C/fine_tune_card.blood:50` | differs |
| Flowchart `R/primitives/Flowchart.tsx:329` | flowchart `C/flowchart.blood:28` | differs |
| GlideMenu `R/primitives/GlideMenu.tsx:13` | none (menus highlight per line, `C/choice_menu.blood:139`) | missing |
| InsightCards `R/primitives/InsightCards.tsx:481` | insight_cards `C/insight_cards.blood:37` | differs |
| LoadingState `R/primitives/LoadingState.tsx:74` | loading `C/loading.blood:29` | differs |
| PromptBar `R/primitives/PromptBar.tsx:146` | prompt_bar `C/prompt_bar.blood:61` | differs |
| RecommendationCard `R/primitives/RecommendationCard.tsx:127` | recommendation_card `C/recommendation_card.blood:50` | differs |
| RecordsTable `R/primitives/RecordsTable.tsx:434` | records_table `C/records_table.blood:61` | differs |
| SearchList `R/primitives/SearchList.tsx:37` | search_palette `C/search_palette.blood:46` | differs |
| SelectionActions `R/primitives/SelectionActions.tsx:142` | selection_actions `C/selection_actions.blood:17` | differs |
| SidebarNav `R/primitives/SidebarNav.tsx:202` | sidebar_nav `C/sidebar_nav.blood:52` | differs |
| StreamingText `R/primitives/StreamingText.tsx:91` | streaming_text `C/streaming_text.blood:60` | differs |
| TaskRows `R/primitives/TaskRows.tsx:136` | task_rows `C/task_rows.blood:51` | differs |
| TaskRowsPlan `R/primitives/TaskRowsPlan.tsx:415` | task_plan `C/task_plan.blood:62` | differs |
| ThinkingState `R/primitives/ThinkingState.tsx:93` | thinking `C/thinking.blood:51` | differs |
| ToolChips `R/primitives/ToolChips.tsx:107` | tool_chips `C/tool_chips.blood:52` | differs |

## Differences and proposed fixes

Size: small (one function, under about 40 lines), medium (one control reworked), large (new behaviour and app state, or several controls).

### Atoms

| Component | Reference | BloodTheme | Lib | Fix | Size |
|---|---|---|---|---|---|
| Button | see F2, F3 | see F2 | yes | F2 + F3 | medium |
| SegmentedControl | h 32 pill track (line 60%), padding 2, thumb slides 200 ms, 13px medium (`SegmentedControl.tsx:18-40`) | separate tabs, h 36, radius 6, chosen = raised + border, no track (`card_parts.blood:110-135`) | yes: own track + `spring`, or `kit/segments_choice.blood:7` | new `segmented` control; keep card_tab for filters | small |
| StreamText | 2 characters / 9 ms, blurred tail of 6, caret 2px x 1.05em, 1 s step blink (`StreamText.tsx:39-78`) | app feeds the text; caret 3 x 12, 500 ms fade pulse (`streaming_text.blood:174-179`) | caret yes; text blur no (only surface frost) | caret 2px, step blink if `Drift` allows (unverified); tail: fade by opacity or explain | small |
| ToolLogo | slack, figma, stripe, linear, notion, github, google, drive, gmail at 16 (`ToolLogo.tsx:5,90`) | Claude, GitHub, Google, ChatGPT for sign-in (`brand_logo.blood:134-155`) | fill only by triangles (`brand_logo.blood` header) | leave out the other logos: third-party trademarks in a public library; let controls take an image or icon from the app. Explain | small (text) |

### Primitives

| Component | Reference (`R/primitives/`) | BloodTheme (`C/`) | Lib | Fix | Size |
|---|---|---|---|---|---|
| AgentAsk | min-h 132, evidence well 176 wide at right, "Connect X" + quiet "Not now", folds to a pill, up to 2 cards behind at 7px offset and smaller, fan on hover, empty row, busy shimmer, "connected" pill (`AgentAsk.tsx:157,437,499`) | plain card; up to 2 edge strips of height 6; no evidence well, fold, empty, busy or done (`agent_ask.blood:52-72`) | edges, hover, fold, transitions yes; rotate yes (`rotation`); shimmer no | evidence slot, fold pill, busy/done/empty states; fan optional | large |
| AgentAvatar | marble orb; sizes 28/44/104; Working = 3.2x flow; Waiting = orange dot top right + hop 1800 ms (`AgentAvatar.tsx:399,449,483`) | 5x5 identicon on circle 36, spinning arc, dot (`agent_avatar.blood:36-53`) | orb only approximated (gradient, canvas); WebGL no; size parameter and hop yes | size parameter, dot top right, hop; keep identicon and explain | small |
| AgentScreen | screen picture 2964:1856, radius 14, max-w 340, hover dims and shows "Open", full-screen viewer with recording badge and timer, connecting spinner, caption below (`AgentScreen.tsx:147-249`) | card with avatar, name, state, log window, Stop / Take over (`agent_screen.blood:51-85`) | `image`, overlay, hover, spinner yes | optional picture with hover "Open" and connecting state; viewer as overlay, else explain | large |
| ApprovalCard | max-w 320, close top right, questions slide 350 ms, "1 / 3" rolling counter with chevrons, radio or checkbox, auto-advance 480 ms, inline custom answer, Skip + Continue disabled until answered, sent state (`ApprovalCard.tsx:57,120,252-277`) | single choice only; Continue hidden until ready; no sent state; no multi select (`question_card.blood:60-104`) | yes (`kit/checkbox.blood:14`, `rolling_number`, `animate`) | multi select, disabled Continue, sent state, gliding highlight | medium |
| ApprovalExpired | max-w 380, "why" strip tucked behind the top with tone per state, tile icon + title + detail, "Expires in 0:10" orange at 5 s or less, Decline quiet + Approve dark with Enter hint, Enter/Escape, folds to one line with Undo, lapsed action per state (`ApprovalExpired.tsx:31-52,210`) | states Waiting/Expired/Failed/Approved/Declined in a flat card; no strip, urgency colour, Undo, "timed out" (`request_card.blood:69-114`) | yes (`on_key`, overlap by stack) | strip, urgency colour, folded line with Undo, TimedOut, key hints | medium |
| AutomationSentence | free-text sentence with ghost completion (Tab), tinted tokens with logos, token menu 232, suggestions, "Turn on" becomes a switch (`AutomationSentence.tsx:357`, script lines 20-25) | parts as buttons/text in a column (`automation_sentence.blood:26-45`) | `text_field`, `popover` yes; inline tokens inside an editable field: not found, likely no | tokens in a wrapped line with picker menu, on/off switch; explain no free typing | large |
| ChatComposer | card 288 high, max-w 380, radius 14, tabs + 3 icon buttons 24, user bubble radius 12 px-3 py-1.5 13px, agent reply header ("for 4s"), fade-up 400 ms, input box inside (`ChatComposer.tsx:64-156`) | tabs as card_tab, scroll list, bubble radius 10; no header buttons, reply header, composer (that is prompt_bar) (`chat.blood:61-95`) | yes | card frame, header actions, reply header, enter fade, compose with prompt_bar | medium |
| CodeBlock | header 44 high with file icon, "Copy" 24 high becoming green "Copied" 1.5 s, +N -N for diff, line-number rule, syntax colour, 3px change bar, row tint, word highlights, max-w 420 (`CodeBlock.tsx:88,160-179`) | header 36, icon-only copy, marks and colours, no feedback or stats (`code_block.blood:46-74`) | tint and bar yes; hatch approximated; highlight needs spans from the app | copied state, stats, row tint + bar, line rule; syntax colours: leave out, explain | medium |
| ContextCards | header "All chunks" + count; cards radius 10 with title bar, character count, border; body 12.5; source chip pill with file type badge and arrow; staggered fade 100 ms (`ContextCards.tsx:68-109`) | title, info, text, source as a pressable line (`context_cards.blood:39-54`) | yes | header/count, title bar divider, pill with type badge, fade | small |
| CredentialSetup | max-w 380, logo + title + "Open" link, two labelled 32 high mono fields, paste routing, inline error ring, "Checking..." shimmer, masked key list + "Replace keys" (`CredentialSetup.tsx:88`, script lines 18-23) | steps, paste/save/remove buttons, no fields, "the key is never drawn" by design (`credential_setup.blood:54-88`) | `text_field` yes | keep the no-drawn-key design and explain; add busy and error styling, masked summary row | small |
| DiffTable | 3 columns (34/30/36%), title bar with hint, category pill with dot, removed red + strikethrough + 18px check r5, added tint, footer "N removals, N additions" + "Apply N changes" (disabled at 0), "applied" pill, max-w 380 (`DiffTable.tsx:49,83-134`) | two-part rows with +/-/~ marks, tick box, summary, Discard + Apply (`diff_table.blood:61-137`) | columns yes; strikethrough: no field found, use a canvas line or colour only | columns, title bar, tints, count in button, disabled, applied state | medium |
| FilterTable | 26 high pill chips with dot and count, 4 columns with grid lines, 23 high tinted status pill, row collapse 300 ms, horizontal scroll from 420 (`FilterTable.tsx:54-116`) | card_tab filters, sortable heads (extra), no counts/dots/pills, narrow = cards below 110 per column (`data_table.blood:43,75-167`) | yes | chips with count and dot, grid lines, status pill column; keep sort and narrow layout and explain | medium |
| FineTuneCard | max-w 240 raised card, "Adjust"/"Edited" header, layout segmented control, 2x2 drag number fields 26 high, type dropdown, no Apply/Reset (`FineTuneCard.tsx:70,204-220`) | rows with -/+ and 6px bar, Apply/Reset (`fine_tune_card.blood:47-100`) | yes (`on_drag`, `popover`, `text_field`) | scrub fields, segmented, dropdown, edited mark; keep steppers for keyboard | large |
| Flowchart | 22px dot canvas, trigger card 300 (36 icon tile, radius 18), condition card 356 with chip dropdowns, kind label, 1.25px bezier, selected ring 1.5px, draggable (`Flowchart.tsx:142-187`) | vertical list of step buttons, 16px straight links, outlined branches (`flowchart.blood:25,41-94`) | canvas `cubic_bezier`, `on_drag` yes | dot background, icon tile, kind label, curved links, selected ring; dragging and condition editor: explain or later | large |
| InsightCards | one card at a time (min-h 278, max-w 344), "Insights 3" + prev/next, prose with mentions, two-series chart with legend and tooltip, anomaly chart with toggle, allocation bar, suggestion pill (`InsightCards.tsx:170-392`) | all cards stacked, value + change + one sparkline 40 high (`insight_cards.blood:34,51-106`) | canvas, hover yes; rich inline text needs own layout | pager, chart 2 series + legend, allocation bar; tooltip later | large |
| LoadingState | 3x3 cells of 4px gap 1.5, variants incl. Surfer video, shimmer label 13, elapsed "1m 5.0s" mono 12, gap 10 (`LoadingState.tsx:52`, header line 10) | Grid/Dots/Orbit, 16px, "4.3 s" / "1:05", no shimmer (`loading.blood:46-93`) | gradient on text not found, so shimmer no; opacity pulse yes | time format, breathing label; leave out Surfer (video/meme), explain shimmer | small |
| PromptBar | rounded(14) or pill, growing textarea max 100, 28px + / mic / send (send always shown, disabled grey), model menu 176, @ and / menu with keys, attachment chips 26, sound bars (`PromptBar.tsx:406-446`) | 36 high field and buttons, attachments as rows (`prompt_bar.blood:73-121`) | `editor`, `popover`, keys yes; rainbow sweep no | disabled send, chips, grow, @// menu, pill variant | large |
| RecommendationCard | max-w 380, inline entity chip and value pill, alternatives drawer, 3-bar meter (4x10), button turns into green "Accepted" (`RecommendationCard.tsx:93,112,144`) | bars canvas, alternatives as choices, no accepted state (`recommendation_card.blood:72-108`) | yes; inline pills need own layout | accepted state, drawer toggle; inline pills after the atoms exist | small |
| RecordsTable | sticky first column, 35 header, resize, row numbers/checkboxes 18, select all, tags with +N, strength dot, links, footer calculations, column config, AI column (`RecordsTable.tsx:199-216,288-405`; `app/globals.css` records rules) | 3 sort tabs, list rows with 28px initials badge, strength text (`records_table.blood:58-134`) | columns, scroll, drag yes; sticky column needs two panes (unverified) | real columns, select all, tag pills, strength dot, count footer; column config and AI column: leave out, explain | large |
| SearchList | max-w 288 raised card, input row 40 with search icon and clear, results 32 radius 6 with gliding highlight, empty state with icon and hint (`SearchList.tsx:52-85`) | bordered field 36, groups (extra), text only empty (`search_palette.blood:60-95`) | yes | icon, clear button, empty state; glide | small |
| SelectionActions | floating 36 high pill bar under the selection, prompt input, Explain/Improve + expand, busy spinner, rewrite, Keep/Discard/Try again, 320 ms (`SelectionActions.tsx:114,304-350`) | card with the marked text and action lines (`selection_actions.blood:23-37`) | pill, overlay yes; anchoring to a text selection: not found, app passes a position | pill bar, busy and result states | medium |
| SidebarNav | 224 to 52 in 280 ms, workspace menu 256, rows 32 radius 8 with 18px icons, search in Chats, footer button, glide highlight (`SidebarNav.tsx:93,119-152`) | 220/56, no icons, first letters when folded, no search or footer (`sidebar_nav.blood:66-138`) | yes (`icon`, `animate`, `popover`) | icons, animated fold, footer slot, search; workspace menu via choice_menu | medium |
| StreamingText | 13px, words appear, inline source chip 18 high with favicon, 24px action icons, "10 sources" toggle with list, follow-ups with separators after done (`StreamingText.tsx:61-66,137-151`) | chips, 36px actions (copy/again/good/bad), follow-ups (`streaming_text.blood:77-124`) | yes | 24-28 actions, sources toggle and list, separators | medium |
| TaskRows | capsule rows (radius 22 closed, 14 open) or one list, 44 high, 24px badge with step number or ring, status pill 22, expandable details (`TaskRows.tsx:28-57,175`) | flat rows 36, 16px sign, retry button, no details or pill (`task_rows.blood:62-126`) | yes | pills, step ring, expand, capsule style | medium |
| TaskRowsPlan | max-w 440, step count, clock, status tag, 16px marks (dashed ring proposed), edit mode with drag/rename/add, inline Approve/Skip, Run plan/Stop/Start over, folds when done (`TaskRowsPlan.tsx:198-263`) | Proposed/Running/Done, yes/no question, Stop (`task_plan.blood:74-125`) | dashed via canvas `dash_period`; drag yes | tag, clock, marks, fold when done; edit mode as second step | large |
| ThinkingState | variants Steps/Reasoning/Search/Coding, shimmer "Thinking" then "Thought for 4 seconds", 1px vertical line, rows 28 at 12.5, search dots and "+7 more", code +adds -dels (`ThinkingState.tsx:141-188`) | one variant with detail and code flag; no line (`thinking.blood:64-119`) | line yes; shimmer no | vertical line, dense rows, search and coding data; explain shimmer | medium |
| ToolChips | "4 tool calls, 2 messages", 28 high rows with icon turning into chevron, chip 22, expandable details, file diff chips with hover preview 288, "+2 more" (`ToolChips.tsx:169-202`) | 36 high rows, chip, no expand or file chips (`tool_chips.blood:65-116`) | yes (`is_hovered`, `popover`) | expand, hover chevron, diff chips; preview popover | medium |

## Missing components: build or leave out

| Reference | Decision | Why |
|---|---|---|
| Chip | build | used by plan, context and automation; small |
| EntityChip | build (in the pill file) | needed for RecommendationCard inline text |
| ValuePill | build (same file) | same |
| StatusPill | build (same file) | needed by FilterTable, TaskRows, TaskRowsPlan, AgentAsk |
| ProgressRing | build | TaskRows badge; `canvas.arc` suffices |
| Switch | build as a thin control over the theme (40x24, thumb 20, 200 ms) | needed by AutomationSentence; `kit.switch` exists but takes kit tokens, not `Look` |
| TextRow | build | simple label/value row; small |
| Shimmer | leave out, or a breathing-opacity label and say so | no text gradient or clip found in Lib (unverified beyond a name search) |
| GlideMenu | build a gliding highlight helper | used by menus, search, sidebar, approval; `spring` can animate the highlight |

The issue forbids components beyond the reference. Existing extras (`brand_logo`, `profile_card`, `media_row`, `music_player`, `sign_in_button`, `sign_in_modal`, `track`, `filter_bar`, `choice_menu`, icons) predate this comparison and serve other purposes; they are not new components from this work.

## Other "Done when" items

- README and CHANGELOG name the website beautifului.dev (`/home/claude/bloodtheme/README.md:9,215`, `CHANGELOG.md:36-43`, `site/index.html:337`, `controls/beautiful_ui_LICENSE-MIT.txt:1`), not the reference repository `https://github.com/slev12397/beautiful-ui`. Add the repository link; small.
- The licence header file lists the derived controls; add every new control to it.
- `site/` shows HTML mock-ups of the controls, so update them after the controls change.

## Groups of small pull requests (no two share a control file or its test file)

Order: G0 first, G1 second, then G2-G8 in parallel, G9 last. The groups follow the existing test files in `controls/`, which each cover several controls. Exception to the file rule: `CHANGELOG.md`, `README.md` and the licence file would be touched by every PR, so they are collected in G9. If the project requires a changelog line per PR, expect trivial conflicts there. Each group is several small PRs, one per control, merged one after another because they share a test file.

| Group | Content | Control files (test file) | Size |
|---|---|---|---|
| G0 foundation | F1 shadows, F2 buttons, F3 transitions, F4 decision | `look`, `card_parts`, `flat_button` (`theme/theme.blood` only if values change) | medium |
| G1 atoms | pills (Chip, EntityChip, ValuePill, StatusPill), switch, segmented, progress ring, text row, glide highlight | new files (new tests) | medium |
| G2 asks | ApprovalCard, ApprovalExpired, AgentAsk, Recommendation | `question_card`, `request_card`, `agent_ask`, `recommendation_card` (`agent_cards_tests`) | large |
| G3 setup | AgentAvatar, AgentScreen, CredentialSetup, FineTune | `agent_avatar`, `agent_screen`, `credential_setup`, `fine_tune_card` (`setup_tests`) | large |
| G4 work log | Thinking, Loading, StreamingText (with StreamText caret), ToolChips, TaskRows, TaskRowsPlan, CodeBlock | `thinking`, `loading`, `streaming_text`, `tool_chips`, `task_rows`, `task_plan`, `code_block` (`agent_reply_tests`, `agent_work_tests`) | large |
| G5 conversation | Chat, PromptBar, SelectionActions, ContextCards | `chat`, `prompt_bar`, `selection_actions`, `context_cards` (`chat_tests`) | large |
| G6 record tables | DiffTable, RecordsTable | `diff_table`, `records_table` (`records_tests`) | large |
| G7 finding and navigation | FilterTable, SearchList, SidebarNav, menu highlight | `data_table`, `search_palette`, `sidebar_nav`, `choice_menu` (`find_tests`, `choice_menu_tests`) | large |
| G8 canvas and sentence | Insight, Flowchart, Automation | `insight_cards`, `flowchart`, `automation_sentence` (`flow_tests`) | large |
| G9 docs and site | repository link, licence list, CHANGELOG, README, `docs/`, site mock-ups | `README.md`, `CHANGELOG.md`, licence file, `site/`, `docs/` | small to medium |

Not checked: whether shared files such as `controls/package.blood` need an entry per new control (if so, G1 owns it).
