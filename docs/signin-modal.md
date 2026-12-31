# The sign-in dialog

A sign-in happens in the browser, not in a window of the app: some providers forbid it there. `controls.sign_in_modal` shows in the app how it went.

| Step | What the user sees | Buttons | Escape sends |
|---|---|---|---|
| `.Waiting` | A dashed line from the browser to the app, and the address to open by hand | Copy address, Cancel | `.Cancel` |
| `.Finishing` | A line with arrows towards the app | Cancel | `.Cancel` |
| `.Worked` | A whole line with a check in a circle | Continue | `.Close` |
| `.Failed` | A broken line with a warning triangle, and the app's text | Close, Try again | `.Close` |

The shape of the line and the headline tell the steps apart, so none depends on colour.

## What the app does

The dialog only draws and says what the user wants. The app:

- opens the browser and finishes the sign-in. Nothing of that is in this repository.
- keeps the `controls.SignInStep`, or nothing while no dialog is open
- draws the dialog last in the `v.stack` that holds the whole window, with the size of the window
- does what the returned `controls.SignInAction` asks for
- moves the keyboard, see below
- puts the address on the clipboard for `.CopyAddress`, then sets `copied` to `true`. Writing the clipboard needs the window (`sh.clipboard_write(address)` on the `ui.Window`), so it takes a window loop of the app's own.
- tells the screen reader, when the dialog opens and each time the step changes, also when `copied` turns `true`: `sh.a11y_announce(controls.sign_in_announcement(step, words), true)`. `ui` announces no change by itself. This needs the window too.

```blood
// In `draw`, in the `v.stack` that holds the whole window, after everything else:
if s.sign_in is .Some(step) {
    controls.sign_in_modal(mut v, "signin", step, controls.SignInWords { title: "Sign in with Example" }, look, window) { move action => .SignIn { action } }
}
```

| Action | The app |
|---|---|
| `.Cancel` | stops the running sign-in and closes the dialog |
| `.CopyAddress` | copies the address |
| `.Retry` | starts the sign-in again, with the step `.Waiting` |
| `.Close` | closes the dialog |

A press beside the dialog does nothing, so that no sign-in is lost by accident.

## Keyboard and screen readers

While the dialog is open, Tab, Enter and Escape stay in it, and what is behind it cannot be pressed. The app moves the keyboard:

1. Before it opens the dialog, it notes what has the keyboard, such as the button that started the sign-in (`ui.Scene.focused` tells).
2. When the dialog opens and each time the step changes, it gives the keyboard to `controls.sign_in_focus_id(scope, "signin", step)`.
3. When the dialog closes, it gives the keyboard back.

`scope` is `v.scope_id()` where the dialog is drawn. `controls.sign_in_button_id` names a single button.

A screen reader finds a dialog named after the title, with the headline and its explanation or the problem in one heading. It hears a change of step only when the app announces it, see above.

## Words, sizes and movement

- `controls.SignInWords` holds every word, in English by default. Set `title` to say what is signed in to. The `problem` of `.Failed` is the app's own text.
- The dialog is at most 420 points wide and fits windows of 320 by 320 points or more. In a much smaller window, such as 240 by 200, it reaches past the edge. The buttons stay in place; what is above them scrolls where the window is too low, and a long address also scrolls in its box. `ui` does not scroll from the keyboard: an app can scroll `controls.sign_in_body_id` itself.
- With `look.less_motion` the arrows stand still.
