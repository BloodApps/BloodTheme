# Sign-in buttons

`controls.sign_in_button` is the "Sign in with …" button for Google, ChatGPT, GitHub and Claude. It only draws and says that it was pressed: signing in stays in your app. What you have to register with each provider, and what their rules say, is in [Sign-in providers](signin.md).

An app gets `controls` with `ui.sh`, see [The window library `ui`](window.md).

- [Use it](#use-it)
- [Several providers](#several-providers)
- [Google's font](#googles-font)
- [States](#states)
- [Words and languages](#words-and-languages)
- [Look and size](#look-and-size)
- [Keyboard and screen readers](#keyboard-and-screen-readers)
- [Logos and trademarks](#logos-and-trademarks)
- [Add a provider](#add-a-provider)

## Use it

```blood
let b = controls.SignInButton { provider: .Claude, light: settings.light }
controls.sign_in_button(mut v, "claude", b, controls.SignInButtonWords {}) { action =>
    .Claude { action }
}
```

`send` turns what the person wants into a message of your app:

| `controls.SignInButtonAction` | When | What to do |
|---|---|---|
| `.SignIn` | Pressed while ready | Start the sign-in |
| `.Wait` | Pressed while waiting | Usually nothing |

## Several providers

Google and OpenAI ask for their button to be as prominent as the others, so give all of them one size. `controls.sign_in_buttons` does that:

```blood
let buttons: [controls.SignInButton; 3] = [
    controls.SignInButton { provider: .Google, light, google_face: settings.google_face },
    controls.SignInButton { provider: .ChatGPT, light },
    controls.SignInButton { provider: .GitHub, light },
]
controls.sign_in_buttons(mut v, "sign-in", buttons, controls.SignInButtonWords {}, room) { provider, action =>
    .SignInWith { provider, action }
}
```

Every button gets the width that the widest one needs, also for long words in another language, and the largest `size` among them. `room` is the width there is in points: the buttons stand in rows of as many as fit, for example one below the other on a phone. With 0 they all stand in one row. Each provider may be in the list once.

## Google's font

Google [asks for Google Sans Medium](https://developers.google.com/identity/branding-guidelines) on its button. The file is [`theme/fonts/GoogleSans-Medium.ttf`](../theme/fonts) (about 2.5 MB), which [`ui.sh`](window.md) puts into `build/deps/theme/fonts/`. Ship it next to your program with `GoogleSans-OFL.txt`. An app without a Google button can leave both out.

Load it once for each window, before the first frame, and keep the answer for the button:

```blood
let google_face = controls.load_google_font(mut window, "fonts", 21u8)
```

The number is a face slot of the window, from 16 (`ui.FACE_USER`) up. Take one that no other font of yours uses: [`example.load_fonts`](../example/example.blood) uses 16 to 20. Then set `SignInButton.google_face: google_face`.

**If the font is not loaded**, because you left out one of the two steps or the file is missing, `load_google_font` answers 0 and the button uses the medium font of the system. It works, but it is not the button Google asks for, and Google checks the button when it verifies an app. So treat a 0 as a fault of your installation.

## States

Set `SignInButton.state`:

| State | Google | ChatGPT | GitHub | Claude |
|---|---|---|---|---|
| `.Ready` | The button | The button | The button | The button |
| `.Waiting` | Unchanged, "Waiting for Google" below | Unchanged, "Waiting for ChatGPT" below | Says "Waiting for GitHub" | Unchanged, "Waiting for Claude" below |
| `.Disabled` | Pale, as Google's button code | 60 percent opaque, as OpenAI's SDK | Grey words and edge, the mark unchanged | Looks as when ready |

All ignore a press while disabled and are then left out by Tab. A screen reader hears that they are dimmed. The buttons of Google, ChatGPT and Claude keep their words while they wait.

Claude [allows only size and light or dark to change](https://platform.claude.com/docs/en/manage-claude/oauth-apps/buttons), so its button has no waiting or disabled look. If you disable it, say nearby why it does nothing, or leave it out. The line below a waiting button makes the control higher. It does not wrap: a line longer than the button makes the control wider (with `sign_in_buttons`, all buttons), so keep the words short.

## Words and languages

`controls.SignInButtonWords` holds the words, English by default. For German:

```blood
let words = controls.SignInButtonWords {
    github: "Mit GitHub anmelden"
    github_waiting: "Warte auf GitHub"
    claude_waiting: "Warte auf Claude"
    google: "Mit Google anmelden"
    google_waiting: "Warte auf Google"
    chatgpt_language: .German
    chatgpt_waiting: "Warte auf ChatGPT"
}
```

**Google** allows translations. In English it recommends "Sign in with Google", "Sign up with Google" or "Continue with Google". Never write only "Google".

**ChatGPT**: OpenAI [recommends](https://developers.openai.com/siwc/website) two labels, chosen with `SignInButtonWords.chatgpt` and `chatgpt_language`. Its page also allows the logo with "ChatGPT" alone beside other short labels; this control does not offer that form. The German ones are those of OpenAI's [own SDK](https://github.com/openai/auth-javascript/blob/main/docs/localization.md), which has many more languages. Only English and German are built in.

| `controls.ChatGptPhrase` | `.English` | `.German` |
|---|---|---|
| `.SignIn` (default) | Sign in with ChatGPT | Mit ChatGPT anmelden |
| `.ContinueWith` | Continue with ChatGPT | Mit ChatGPT fortfahren |

**The words on the Claude button stay English.** Claude fixes them, and its German page lists the same English phrases. You can only pick one with `SignInButtonWords.claude`:

| `controls.ClaudePhrase` | Words |
|---|---|
| `.SignIn` (default) | Sign in with Claude |
| `.SignUp` | Sign up with Claude |
| `.ContinueWith` | Continue with Claude |
| `.LogIn` | Log in with Claude |
| `.LinkAccount` | Link your Claude account |
| `.LinkIdentity` | Link your Claude identity |

The lines of a waiting button (`claude_waiting`, `google_waiting`, `chatgpt_waiting`) are not on the button, so translate them.

## Look and size

The button does not take the colours or fonts of a theme. It is flat and uses the system font, except for [Google's](#googles-font). OpenAI's own SDK writes its button in Arial or Helvetica; ours uses the system medium font. `SignInButton.light` picks the light or the dark button, so pass what your app is.

| Part | Light | Dark |
|---|---|---|
| Claude: fill, hover, words, edge | `#FFFFFF`, `#F5F4ED`, `#141413`, `#87867F` | `#141413`, `#262624`, `#FAF9F5`, `#73726C` |
| GitHub: fill, hover, words, edge | `#FFFFFF`, `#F2F2F2`, `#000000`, `#8C8C8C` | `#000000`, `#262626`, `#FFFFFF`, `#737373` |
| Google: fill, hover, words, edge | `#FFFFFF`, `#EEEEEE`, `#1F1F1F`, `#747775` | `#131314`, `#262627`, `#E3E3E3`, `#8E918F` |
| ChatGPT: fill, hover, words, edge | `#FFFFFF`, none, `#000000`, `#D4D4D4` | `#000000`, none, `#FFFFFF`, `#525252` |

All buttons have the same sizes: 40 points high at 14 point words with 20 point lines, a logo of 20 points, 12 points at the sides and 10 between logo and words.

- **Claude**: colours and sizes are those of its page.
- **Google**: fill, edge, words and sizes are those of [its page](https://developers.google.com/identity/branding-guidelines). Hover and disabled are those of the button code that the page's configurator writes. Its corners are 4 points round, the others 8. There is no neutral (grey) variant, and no colour of its own while pressed.
- **ChatGPT**: white or black with the logo, as OpenAI's [formats](https://developers.openai.com/siwc/website). The edge, so that a white button shows on white, and the disabled look are those of its own SDK. OpenAI's formats are 45 points high and its SDK's button at least 44. Ours is 40, like the others in a row.
- **GitHub** publishes no button, so its greys are ours.

- `size` is the size of the words in points, 14 by default and at least 10. Everything but the edge and the room around it grows with it. At 14 the button is 40 points high.
- `width` makes the button wider than its contents. For [several providers](#several-providers) use `sign_in_buttons`.
- Around the visible button the control takes 4 points on every side, which are filled while it has the keyboard.

## Keyboard and screen readers

Tab reaches the button, and Enter or Space press it. With the keyboard it gets a ring in the colour of its words. The ring also shows while the mouse holds the button down. That differs from Claude's page, which shows it for the keyboard only; `ui` cannot tell the two apart.

A screen reader hears the words and "button". The logo is only a picture. `ui` has no screen reader support on Linux yet, see [What `ui` lacks](window.md#what-ui-lacks).

## Logos and trademarks

The Claude logo is a trademark of Anthropic, PBC, the GitHub Invertocat mark of GitHub, Inc., the Google "G" of Google LLC, and the ChatGPT logo of OpenAI. **They are not covered by the MIT licence of this repository**, and the licence gives no right to use them. Follow each owner's rules, and do not suggest that they stand behind your app.

- Claude: the [button page](https://platform.claude.com/docs/en/manage-claude/oauth-apps/buttons) and the [Linked Identity Terms](https://www.anthropic.com/legal/linked-identity-terms). The logo is the path of `claude-logo.svg` from that page, unchanged.
- GitHub: the [logo page](https://brand.github.com/foundations/logo). It names "show integration" among the allowed uses, but not sign-in buttons, and asks for written permission for other uses. It also counts combining the logo with words as changing it. **The maintainer of BloodTheme chose to use the mark** on this button. Decide for your own app whether you do too. The mark is the path of `mark-github-24.svg` from GitHub's [`@primer/octicons`](https://github.com/primer/octicons) 19.44.0, unchanged, in black on the light button and white on the dark one. Its MIT licence is in [`brand_logo_LICENSE-octicons.txt`](../controls/brand_logo_LICENSE-octicons.txt). Keep the button less prominent than your own app's name.
- Google: the [branding guidelines](https://developers.google.com/identity/branding-guidelines). The "G" is the current one with the colour gradient, which the page asks for. It comes from the page's own download, `signin-assets.zip`, folder "Android + Web": the outline is the mask path of the square icon button's SVG, copied unchanged. The SVG makes the colours with a gradient and blur effects that `ui` cannot draw, so the control holds a grid of 17 by 17 colours fitted to the PNG of four times the size, and blends between them over small triangles. The colours are close to Google's pixels, not identical. [`tools/google_g.py`](../tools/google_g.py) writes both into `controls/brand_logo_google.blood`. "Google" and "Google Sans" are trademarks of Google LLC. The font is under the [SIL Open Font License](../theme/fonts/GoogleSans-OFL.txt), from [Google Fonts](https://github.com/google/fonts/tree/main/ofl/googlesans), fixed to one weight by [`tools/fonts.py`](../tools/fonts.py).
- ChatGPT: the [button formats](https://developers.openai.com/siwc/website), the [UI rules](https://developers.openai.com/siwc/ui-ux-guidelines) and the [brand guidelines](https://openai.com/brand/). The logo is `CHATGPT_MARK_PATH` of OpenAI's [auth-javascript](https://github.com/openai/auth-javascript/blob/39f0c91e9c3ffae71a64469fb1ce0d9542e6a837/packages/core/src/client/brand.ts), unchanged. That repository is under the Apache License 2.0, which does not cover trademarks; its text is in [`brand_logo_LICENSE-APACHE-2.0.txt`](../controls/brand_logo_LICENSE-APACHE-2.0.txt). Sign in with ChatGPT is [not open to every app](signin.md#chatgpt-openai), and the UI rules ask for more than the button, such as a note after the first sign-in and a "Manage usage" link. Your app has to do that.

`ui` cannot fill a path, so [`brand_logo.blood`](../controls/brand_logo.blood) fills the outlines with triangles and smooths the edges itself. An app needs no picture files. The two licence files come with `controls`; ship them with your app.

## Add a provider

In [`controls/`](../controls):

1. Add it to `SignInProvider`.
2. Add its official logo path, square and colours to `brand_logo.blood`, with its owner and source in the trademark note. A path can have several shapes, and a shape inside another is a hole. A logo of several colours gets one path for each.
3. Add its colours to `button_paint`, its words to `SignInButtonWords` and `button_words`.
