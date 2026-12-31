# Sign-in buttons

`controls.sign_in_button` is the "Sign in with …" button for GitHub and Claude. It only draws and says that it was pressed: signing in stays in your app. What you have to register with each provider, and what their rules say, is in [Sign-in providers](signin.md).

An app gets `controls` with `ui.sh`, see [The window library `ui`](window.md).

- [Use it](#use-it)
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

## States

Set `SignInButton.state`:

| State | GitHub | Claude |
|---|---|---|
| `.Ready` | The button | The button |
| `.Waiting` | Says "Waiting for GitHub" | The button unchanged, with "Waiting for Claude" in a line below it |
| `.Disabled` | Grey words and edge, the mark unchanged | Looks as when ready |

Both ignore a press while disabled and are then left out by Tab. A screen reader hears that they are dimmed.

Claude [allows only size and light or dark to change](https://platform.claude.com/docs/en/manage-claude/oauth-apps/buttons), so its button has no waiting or disabled look. If you disable it, say nearby why it does nothing, or leave it out. The line below a waiting button makes the control higher. It does not wrap: a line longer than the button makes the control wider and moves the button, so keep the words short.

## Words and languages

`controls.SignInButtonWords` holds the words, English by default. For German:

```blood
let words = controls.SignInButtonWords {
    github: "Mit GitHub anmelden"
    github_waiting: "Warte auf GitHub"
    claude_waiting: "Warte auf Claude"
}
```

**The words on the Claude button stay English.** Claude fixes them, and its German page lists the same English phrases. You can only pick one with `SignInButtonWords.claude`:

| `controls.ClaudePhrase` | Words |
|---|---|
| `.SignIn` (default) | Sign in with Claude |
| `.SignUp` | Sign up with Claude |
| `.ContinueWith` | Continue with Claude |
| `.LogIn` | Log in with Claude |
| `.LinkAccount` | Link your Claude account |
| `.LinkIdentity` | Link your Claude identity |

`claude_waiting` is not on the button, so translate it.

## Look and size

The button does not take the colours or fonts of a theme. It is flat and uses the system font. `SignInButton.light` picks the light or the dark button, so pass what your app is.

| Part | Light | Dark |
|---|---|---|
| Claude: fill, hover, words, edge | `#FFFFFF`, `#F5F4ED`, `#141413`, `#87867F` | `#141413`, `#262624`, `#FAF9F5`, `#73726C` |
| GitHub: fill, hover, words, edge | `#FFFFFF`, `#F2F2F2`, `#000000`, `#8C8C8C` | `#000000`, `#262626`, `#FFFFFF`, `#737373` |

The Claude colours and sizes are those of its page. GitHub publishes no button, so its greys are ours, and its button has the sizes of the Claude one so that the two line up.

- `size` is the size of the words in points, 14 by default and at least 10. Everything but the edge and the focus ring grows with it. At 14 the button is 40 points high.
- `width` makes the button wider than its contents, for example to give several buttons one width.
- Around the visible button the control takes 4 points on every side for the focus ring.

## Keyboard and screen readers

Tab reaches the button, and Enter or Space press it. With the keyboard it gets a ring in the colour of its words. The ring also shows while the mouse holds the button down. That differs from Claude's page, which shows it for the keyboard only; `ui` cannot tell the two apart.

A screen reader hears the words and "button". The logo is only a picture. `ui` has no screen reader support on Linux yet, see [What `ui` lacks](window.md#what-ui-lacks).

## Logos and trademarks

The Claude logo is a trademark of Anthropic, PBC, and the GitHub Invertocat mark is a trademark of GitHub, Inc. **They are not covered by the MIT licence of this repository**, and the licence gives no right to use them. Follow each owner's rules, and do not suggest that they stand behind your app.

- Claude: the [button page](https://platform.claude.com/docs/en/manage-claude/oauth-apps/buttons) and the [Linked Identity Terms](https://www.anthropic.com/legal/linked-identity-terms). The logo is the path of `claude-logo.svg` from that page, unchanged.
- GitHub: the [logo page](https://brand.github.com/foundations/logo). It names "show integration" among the allowed uses, but not sign-in buttons, and asks for written permission for other uses. It also counts combining the logo with words as changing it. **The maintainer of BloodTheme chose to use the mark** on this button. Decide for your own app whether you do too. The mark is the path of `mark-github-24.svg` from GitHub's [`@primer/octicons`](https://github.com/primer/octicons) 19.44.0, unchanged, in black on the light button and white on the dark one. Keep the button less prominent than your own app's name.

`ui` cannot fill a path, so [`brand_logo.blood`](../controls/brand_logo.blood) fills the outline with triangles and smooths the edge itself. An app needs no picture files.

## Add a provider

In [`controls/`](../controls):

1. Add it to `SignInProvider`.
2. Add its official logo path and colour to `brand_logo.blood`, with its owner and source in the trademark note. The path must be one closed outline without holes.
3. Add its colours to `button_paint` and its words to `SignInButtonWords`.
