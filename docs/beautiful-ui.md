# Beautiful UI and the controls

How the controls of `controls/` compare with [slev12397/beautiful-ui](https://github.com/slev12397/beautiful-ui), component by component, after the work of [issue #111](https://github.com/BloodApps/BloodTheme/issues/111).

"matches" means that the differences of the first comparison are closed. It was judged by reading the code, not by comparing screens. Colours, font, corners and the height of controls are BloodTheme's own and do not count as differences. The [showcase page](../site/) shows HTML replicas, not the controls themselves.

| | matches | differs | total |
|---|---|---|---|
| Atoms | 7 | 5 | 12 |
| Primitives | 3 | 25 | 28 |
| All | 10 | 30 | 40 |

## Atoms

| Reference | BloodTheme | State | Reason or note |
|---|---|---|---|
| Button | card_button, flat_button | differs | pill, small size, five kinds and disabled are there; no shrink on press (no such style in `ui`), and the regular height stays `control_height` (36) so that it is easy to hit |
| Chip | token_chip | matches |  |
| EntityChip | entity_chip | differs | a disc with the first letter instead of a logo: no third-party marks, and the app has no image to pass |
| ProgressRing | progress_ring | matches |  |
| SegmentedControl | segmented | matches | card_tab stays for tabs and filters |
| Shimmer | none | differs | left out: no gradient or clip over text was found in `ui`; moving signs and pills say that work goes on |
| StatusPill | status_pill | matches |  |
| StreamText | streaming_text | differs | the app feeds the text; the caret is solid and there is no blurred tail |
| Switch | toggle_switch | matches | automation_switch and the choices of fine_tune_card are drawn on their own |
| TextRow | text_row | matches |  |
| ToolLogo | brand_logo | differs | the logos of other products are left out: trademarks in a public library |
| ValuePill | value_pill | matches |  |

## Primitives

| Reference | BloodTheme | State | Reason or note |
|---|---|---|---|
| AgentAsk | agent_ask | differs | evidence, fold, busy, done and empty are there; waiting asks are edges, not smaller cards that fan out on hover |
| AgentAvatar | agent_avatar | differs | a pattern made from the name instead of a marble orb; no hop while waiting |
| AgentScreen | agent_screen | differs | picture, "Open" and connecting are there; the app draws the large view, so no recording badge or timer; the log and buttons stay |
| ApprovalCard | question_card | differs | several answers, disabled "Continue" and the sent state are there; no slide, rolling counter or auto-advance |
| ApprovalExpired | request_card | differs | strip, urgent time, "Undo" and "timed out" are there; no Enter and Escape shortcuts or key hints |
| AutomationSentence | automation_sentence | differs | wrapped sentence with tinted parts and a switch; no free typing or completion (no tokens inside a field in `ui`), the app opens the menu of a part |
| ChatComposer | chat | differs | card, head buttons and reply heading are there; the input is `prompt_bar`, which the app puts below |
| CodeBlock | code_block | differs | copied state, line counts, tint and bar are there; no syntax colours or marked words |
| ContextCards | context_cards | differs | count, title bar and source pill are there; the file type is text in the pill, and the cards are not staggered |
| CredentialSetup | credential_setup | differs | no input fields on purpose: the key is never drawn; masked row, checking and error are there |
| DiffTable | diff_table | matches | the summary also counts changed rows |
| FilterTable | data_table (filter_table) | differs | chips, grid lines and status pills are there; sorting and cards on narrow screens are kept, rows do not collapse |
| FineTuneCard | fine_tune_card | differs | drag fields, choices and "Edited" are there; buttons beside the fields and "Apply"/"Reset" are kept for the keyboard, no dropdown |
| Flowchart | flowchart | differs | dots, kinds, curves and the selected ring are there; no dragging or condition editor |
| GlideMenu | glide (helper) | differs | used in menus, search and the side bar; it follows the mouse, and the question card does not use it |
| InsightCards | insight_cards | differs | pager, two courses, shares and suggestion are there; no tooltip, text with mentions or anomaly toggle |
| LoadingState | loading | differs | cells and time are as in the reference; no shimmer and no video variant |
| PromptBar | prompt_bar | differs | round send button, chips and attach are there; a one-line field, no `@` or `/` menu, no pill variant |
| RecommendationCard | recommendation_card | matches |  |
| RecordsTable | records_table | differs | columns, select all, tags, strength and count are there; no sticky or resizable columns, links, column settings or AI column |
| SearchList | search_palette | matches | groups are an addition |
| SelectionActions | selection_actions | differs | pill bar with busy and result; the app places it and rewrites the text |
| SidebarNav | sidebar_nav | differs | signs, folding, search, footer and glide are there; the app opens the workspace menu with `choice_menu` |
| StreamingText | streaming_text | differs | sources list, small actions and separators are there; words do not fade in and sources have no icons |
| TaskRows | task_rows | differs | capsules, marks, pills and details are there; no variant as one joined list |
| TaskRowsPlan | task_plan | differs | tag, count, clock, marks and folding are there; no editing of steps |
| ThinkingState | thinking | differs | line, dense rows and changed lines are there; no shimmer, one layout for all four kinds |
| ToolChips | tool_chips | differs | detail, arrow on hover and changed lines are there; no preview on hover or "+2 more" |

## For all components

- Cards cast the theme's card shadow, and cards that appear later fade in. Both movements stop with `Look.less_motion`.
- Nothing shrinks while pressed, although the reference does so.
- Some controls hold more than the reference, such as `brand_logo`, `profile_card`, `media_row`, `music_player` and the sign-in parts. They are not part of this comparison.
