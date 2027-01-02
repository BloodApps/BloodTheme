# Movement

How things move in every app with BloodTheme: what moves, how fast, and what stays still. The times belong to the theme, so an app in Oxygen glides and one in Monitor jumps without any work in the app.

- [Six movements](#six-movements)
- [Times of the themes](#times-of-the-themes)
- [Rules](#rules)
- [The music](#the-music)
- [The one celebration](#the-one-celebration)
- [The mascot](#the-mascot)
- [What never moves](#what-never-moves)
- [In Blood](#in-blood)
- [On a website](#on-a-website)

## Six movements

Take one of these. If none fits, the change probably needs no movement.

| Movement | For | What happens | Time |
|---|---|---|---|
| **Press** | buttons, signs | shrinks to `press_scale` under the mouse or finger, and its colour changes. [In Blood](#in-blood) the controls only change the colour | `press_ms` |
| **Switch** | switch, choice, check mark, play and pause, another page | the thumb or the light glides, colours fade. A page fades out before the next one fades in, so that two texts never lie on each other | `switch_ms` |
| **Open** | dialog, menu, message, hint, a card that arrives | fades in and travels `open_distance` away from what opened it. Behind a dialog the window darkens | `open_ms`, leaving ⅔ of it |
| **Edge** | player bar, drawer | fades in and travels `space.xl` from the edge it lives at, and leaves to the same edge | `move_ms`, leaving ⅔ of it |
| **Room** | side bar, unfolding, a row that is added, deleted or moved, a progress bar | neighbours move over. Signs keep their place, words only fade | `move_ms` |
| **Carry along** | a picture that is in the list and on the page behind it | the same picture grows from one place to the other and stays solid. It is never seen twice | `move_ms` |

An app window opens, closes and maximizes the way the system does it. When an app starts, the window stands still and its content fades in once, as Open. While the window is in the background, its title and side bar are paler, as Switch.

## Times of the themes

In milliseconds, from [`theme/theme.blood`](../theme/theme.blood). 0 means at once.

| Theme | Press | Switch | Open | Edge, Room, Carry along | Distance of Open | Swing (`bounce`) |
|---|---|---|---|---|---|---|
| Vein | 90 | 180 | 240 | 300 | 8 | 0 |
| Arterial | 60 | 130 | 180 | 220 | 14 | 35 |
| Plasma | 140 | 360 | 460 | 560 | 18 | 28 |
| Oxygen | 120 | 300 | 420 | 520 | 28 | 0 |
| Monitor | 0 | 80 | 120 | 160 | 0 | 0, what comes and goes does it in three steps |
| X-ray | 0 | 0 | 80 | 0 | 0 | 0 |
| Rescue | 60 | 110 | 160 | 200 | 16 | 0 |

In themes with no distance, things from an edge only fade.

## Rules

- **One main movement at a time.** What accompanies it is smaller or quieter.
- **Turn around, never restart.** When the user changes their mind halfway, the movement goes back from where it is.
- **Leaving is faster than coming**, two thirds of the time.
- **Only Switch and Open may swing**, and only in themes with a `bounce`. Colours, sizes and things that leave never do.
- **Rows come one after the other only when a list is opened for the first time:** 30 ms apart for the first six, the rest together. Not after filtering, sorting or scrolling. The websites do it; the controls show all rows together, and `controls.data_table` fades in rows that are added at its end.
- **A sign for waiting appears after 300 ms.** What is done sooner shows none.
- **Nothing blocks.** A button works while it still moves.
- **Movement never carries the message alone.** A word, a sign or a colour says the same.
- **Less motion** means that everything changes at once, and loops show a still picture.

## The music

`controls.player_island` can show waves around itself that follow the sound, `MusicPlayer.waves`. They are the only thing that moves for as long as something plays.

- They only move with what is heard. In a pause they sink back into the island within a third of a second.
- They take no room, no clicks, and a screen reader does not hear of them.
- The user chooses the kind, the opacity and the strength in the app, and can turn them off.
- "Less motion" shows none.

## The one celebration

`controls.rising_hearts` is the only movement that explains nothing: hearts leap up from a place, spread, and fade within two seconds. It is for what somebody loves themselves, when they love it and when that part plays.

- At most nine hearts at once. While a part plays on, a single one follows about every 600 ms.
- They lie over everything, never take a press, and come from the place that is loved.
- Words, a sign or a colour say the same, because a screen reader does not hear of them.
- The user can switch them off. With less motion there are none.

Words that come one after the other belong to `controls.comment_card` and to the bubble of the mascot alone: 65 ms apart, each in 260 ms. The user can have the card fade in as a whole instead.

## The mascot

`controls.bloody` is company, not a control. He moves by himself, so he has stricter rules than everything else:

- Eyes first, then the face, then the body, and the liquid skin last. While he rests, nothing bounces.
- He rests at a place that the app calls free, comes a little towards the pointer, and gets out of its way when it comes near. He never takes a click.
- He dances only to what is heard. Waves leave his skin where the sound is loud, so they never close to a ring around him.
- At a drop of the music he goes wild for under two seconds: a leap, a burst, a whirl, a slam or a dash. The app can turn that down to nothing, `Bloody.at_drop`.
- What he says is a text that the app has anyway. His hearts come with what the user loves.
- The user can switch him off in the app.
- With less motion he stands still: no dance and no waves, and his bubble and his eyes change at once.

While he rests, `waits_ms` says how long the next picture can wait, so that an app at rest does not draw 60 pictures a second for him.

## What never moves

- typing, selecting, the text cursor and the frame around the element with the keyboard
- what the user drags: the edge of the window, a slider, a row. It follows the hand, and only its neighbours move
- filtering, searching, and scrolling with keys
- a waveform and a level meter: they follow the sound
- errors: a text and a colour, no shaking

## In Blood

[`controls/movement.blood`](../controls/movement.blood) turns the times of a theme into springs of Blood's package `motion`.

Something that comes and goes:

```blood
let at = controls.presence(mut v, "player", s.playing, .Edge, look)
if at.shown {
    let style = v.style(ui.Style { opacity: at.opacity })
    v.col("player", ui.Box { h: .Hug, style }) { mut v => draw_player(s, mut v) }
    v.spacer("below", .Fill, .Fixed(std.f32.max(margin - at.away, 0.0)))
}
```

Call `presence` in every draw, also while the thing is closed: the first call only takes note of the state. Leave `animate`, `fade_enter` and `fade_exit` off what you draw with it, or it moves twice. What leaves can still be pressed until it is gone. `at.open` is false by then, so ignore there what must not happen twice.

A dialog or a menu that is drawn only while it is open needs no state at all:

```blood
if s.asks {
    v.stack("ask", ui.Box { w: .Fill, h: .Fill, style: v.style(ui.Style { overlay: true, blocks_input: true, ..controls.movement_enter(.Open, 1.0, look) }) }) { mut v =>
        v.col("place", ui.Box { w: .Fill, h: .Fill, align: .Center, justify: .Center, style: v.style(controls.movement_leave(.Open, look)) }) { mut v => draw_ask(s, mut v) }
    }
}
```

It fades away in place. Closed halfway, it leaves from where it is. Opened again while it still fades, it starts from the beginning: take `presence` where that happens often. `controls.choice_menu` and `controls.sign_in_modal` do this by themselves.

Something that moves, grows or changes its colour in place gets a `transition` instead of `animate`:

```blood
// A thumb that glides, and swings in Arterial and Plasma.
v.style(ui.Style { bg: .Some(colour), transition: controls.movement_curve(.Switch, look) })
// A colour or a size, which never swings.
v.style(ui.Style { bg: .Some(colour), transition: controls.movement_fade(.Switch, look) })
```

Something the app draws itself, such as how far a bar is filled, gets its number from `controls.movement_number(mut v, name, target, kind, look)`. For `v.spring` take `controls.movement_token(kind, look)`. `.None` means at once: do not call `v.spring` then.

One line at the top of `draw` lets the whole window fade when the user changes the theme or switches to light:

```blood
let look = controls.fading_look(mut v, controls.Look.of(theme.find(s.theme), s.light))
```

| | |
|---|---|
| Less motion | Set `less_motion` of `controls.Look`. On Linux `ui` cannot read the setting of the system, so give the user a switch for it in the app |
| Carry along | `v.shared(tag)` with the same tag on both pictures. The second one grows out of the first when it appears in the draw that leaves the first one out |
| Hover and press | `ui` paints `hover_bg` and `pressed_bg` at once, without a transition, and does not tell `draw` what is pressed. So the controls do not shrink. An app that keeps track of it can set `Style.scale` |
| `Style.transition` | has one spring for coming and leaving. Use `presence` where leaving has to be faster |
| `Style.fade_exit` | fades in place and does not travel. What a `canvas` draws, such as a sign, is gone at once |

The controls of this repository do all this by themselves. The player bar is different on purpose: it shows the place in the song as it is and does not glide there.

## On a website

The websites of the apps need no code for this. Each one loads the shared menu from BloodTheme, and with it [`web/movement.js`](../web/movement.js), which moves the whole page by these rules:

| | |
|---|---|
| Press | buttons get smaller while they are pressed |
| Switch | the light of a choice glides, and light and dark fade into each other |
| Open | parts of the page appear when they are first scrolled into view, and so does a message of a form |
| Room | the menu folds to its logos, the list of apps opens on a phone, and `<details>` unfolds |

What is in the window at the start stays still, because there the blood makes the entrance. "Pause animations" and the setting of the system for less motion stop all of it.

For a page of your own, [`stylesheet/themes.css`](../stylesheet/themes.css) has the times as `--press-time`, `--switch-time`, `--open-time` and `--move-time`, with `--ease`, `--open-distance` and `--press-scale`. The curve of a theme already swings where the theme does, so use `ease-out` for colours and for what leaves.

```css
.dialog { animation: appear var(--open-time) var(--ease); }
@keyframes appear { from { opacity: 0; transform: translateY(var(--open-distance)); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
```
