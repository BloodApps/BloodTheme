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

A screen reader is given the title as the name of the dialog's pane, and the headline with its explanation or the problem as one polite live message. `ui` has no role for dialogs that an app can set, so it is not announced as a dialog.

## Words, sizes and movement

- `controls.SignInWords` holds every word, in English by default. Set `title` to say what is signed in to. The `problem` of `.Failed` is the app's own text.
- The dialog is at most 420 points wide and fits windows from 320 points. A long problem scrolls above the buttons where the window is too low, and a long address scrolls in its box. `ui` does not scroll from the keyboard: an app can scroll `controls.sign_in_body_id` itself.
- With `look.less_motion` the arrows stand still.
