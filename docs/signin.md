# Sign-in providers

Which providers an app can offer as "Sign in with …", what you have to register first, and what the button has to look like.

All provider pages linked here were **read on 2026-12-31**. Terms and programs change, and some of these are only weeks old, so open the linked page again before you build or publish. This is a summary for developers, not legal advice.

- [Overview](#overview)
- [Google](#google) · [GitHub](#github) · [Claude](#claude) · [ChatGPT (OpenAI)](#chatgpt-openai) · [Apple](#apple) · [Microsoft](#microsoft) · [Discord](#discord)
- [On iOS](#on-ios)

## Overview

"Desktop app" here means an app on the person's computer with no server of its own.

| Provider | Can an app offer it? | Desktop app | Where only an API key is possible |
|---|---|---|---|
| [Google](#google) | yes | loopback address and PKCE | |
| [GitHub](#github) | yes | loopback address, with a client secret shipped in the app | |
| [Claude](#claude) | yes, beta | public client with PKCE | every AI request with the person's own account: sign-in gives identity only |
| [ChatGPT](#chatgpt-openai) | only open-source or locally hosted apps, or selected partners | client registers itself at sign-in | every app outside those two groups |
| [Apple](#apple) | yes, paid developer program | not checked | |
| [Microsoft](#microsoft) | yes | public client with PKCE | |
| [Discord](#discord) | yes | public client with PKCE | |

**Secrets.** An app that runs on a person's device cannot keep a secret. Never commit a client secret or a token to a public repository. Keep tokens on the person's device, in the place the system has for secrets.

## Google

Pages read on 2026-12-31.

- A desktop app opens the system browser and receives the answer on a [loopback address](https://developers.google.com/identity/protocols/oauth2/native-app) (`http://127.0.0.1:port`), listed for macOS, Linux and Windows. Use PKCE: Google says desktop apps [cannot keep secrets](https://developers.google.com/identity/protocols/oauth2/native-app). A client secret is created anyway and is optional in the token request.
- For Android and iOS, Google [points to separate guides](https://developers.google.com/identity/protocols/oauth2/native-app), and those clients have no client secret. Do not use the desktop client there.
- While the project is in [testing](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview), at most 100 listed test users can sign in. An app that asks only for `openid`, `email` and `profile` is the exception: anyone can sign in, and sees a warning that the app is in testing.
- Google shows the app's name and logo only after [brand verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification). It needs a verified domain, a home page and a privacy policy. It usually takes minutes, or 2 to 3 business days with a manual review.
- Sensitive or restricted scopes need [their own verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview).
- The pages read for this file name no fee.

**What you have to do** ([steps](https://developers.google.com/identity/protocols/oauth2/native-app)):

1. Create a project in the Google API Console.
2. Create an OAuth client of the type "Desktop app", and one of its own for each mobile system.
3. Set app name, support address, home page and privacy policy, publish the app, and submit it for brand verification.

**Button** ([rules](https://developers.google.com/identity/branding-guidelines), required for verification):

- Text "Sign in with Google", "Sign up with Google" or "Continue with Google"; translations are welcome.
- The "G" keeps its standard colours and size and stands on a light, dark or neutral background as the page shows. No one-colour "G", no logo of your own.
- Light: fill `#FFFFFF`, 1 px border `#747775`, text `#1F1F1F`. Dark: fill `#131314`, border `#8E918F`, text `#E3E3E3`. Neutral: fill `#F2F2F2`, no border, text `#1F1F1F`.
- Font Google Sans Medium, 14/20.
- At least as prominent as other sign-in buttons.

## GitHub

Pages read on 2026-12-31.

- The web flow returns to a [loopback address](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#loopback-redirect-urls); the port may differ from the registered one. GitHub recommends `127.0.0.1`, not `localhost`.
- The web flow needs the [client secret](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/best-practices-for-creating-an-oauth-app#client-secrets), also with PKCE. GitHub says a native app has to ship it in its code, should use PKCE, and should not trust a token just because it came from its client ID.
- The [device flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/best-practices-for-creating-an-oauth-app#dont-enable-device-flow-without-reason) needs no secret, but GitHub says to use it only for command line tools, devices or systems without a browser, because it can be misused for phishing.
- [From 2027-01-05](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/best-practices-for-creating-an-oauth-app#use-expiring-access-tokens), newly registered apps get only expiring user tokens: the access token lasts 8 hours and the refresh token 6 months. The sign-in logic must renew them.
- GitHub [prefers GitHub Apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/best-practices-for-creating-an-oauth-app#use-a-github-app-instead) over OAuth apps.
- The pages read for this file name no fee and no review.

**What you have to do** ([steps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)):

1. In Settings → Developer settings → OAuth apps, register a new app: name, home page and callback URL.
2. Create a client secret.

**Button** ([logo rules](https://brand.github.com/foundations/logo)):

- GitHub publishes no sign-in button. Its page allows the Invertocat as a social button to a profile or project, and to show that a project integrates with GitHub; any other use of its marks needs written permission. It does not name sign-in buttons.
- Do not change the logo: no other colours, shapes or effects. It appears in white or black (in few cases grey or green), with enough contrast.
- Keep it less prominent than your own app's name, and do not suggest that GitHub stands behind the app.

## Claude

Pages read on 2026-12-31. The program is a [beta](https://www.anthropic.com/legal/linked-identity-terms).

- [Sign in with Claude](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude) is OpenID Connect with PKCE. The app receives an account identifier and, if the person approves, name and email address. It gets no access to their chats or their plan.
- A desktop, mobile or command line app without a server is a [public client](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude-setup#step-1-choose-a-client-type) and sends no secret. Local addresses may use HTTP, and `http://localhost:*/callback` [matches any port](https://platform.claude.com/docs/en/manage-claude/oauth-apps/endpoints-and-parameters#redirect-uri-rules).
- A new app is in testing: only [up to 10 test users](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude-setup#test-user-rules) can sign in. To open it to everyone, Anthropic [reviews it](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude-setup#step-6-publish-the-app-for-review), and the home page must be on a domain of your own that you can prove with a DNS record.
- **AI features need the person's own API key.** Signing in [does not let the app use Claude](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude) for them. Anthropic [does not permit](https://code.claude.com/docs/en/legal-and-compliance) third-party developers to send requests through a person's Free, Pro, Max or Ultra plan, or to collect their claude.ai credentials. The same page also says developers may not offer "Claude.ai login" in their apps; the identity sign-in described here is a separate, registered program.
- Letting a person pay for Claude usage in your app is [Linked billing](https://platform.claude.com/docs/en/manage-claude/oauth-apps/linked-billing), a separate feature that [needs a server](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude-setup#step-1-choose-a-client-type).
- The [Linked Identity Terms](https://www.anthropic.com/legal/linked-identity-terms) require a privacy policy that covers the sign-in data, shown with your terms before an account is created; deleting that data within 30 days after the account closes or when the person asks; and another way to reach the account if Claude sign-in stops working.
- Some people in Claude Enterprise organizations [cannot sign in](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude#considerations), so always offer another way.

**What you have to do** ([setup](https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude-setup)):

1. Get a Claude Console organisation (not a claude.ai one) and its Admin role.
2. Create an OAuth app as a public client with the redirect address, accept the Linked Identity Terms, and add home page and logo.
3. Add test users and test.
4. Submit the app for review. Start early: a DNS change can take 48 hours.

**Button** ([rules and HTML](https://platform.claude.com/docs/en/manage-claude/oauth-apps/buttons)):

- Text "Sign in with Claude", "Sign up with Claude", "Continue with Claude", "Log in with Claude", "Link your Claude account" or "Link your Claude identity".
- Take logo, colours and sizes from that page.
- Use the name and logo only to present this sign-in option, without suggesting that Anthropic endorses the app.

## ChatGPT (OpenAI)

Pages read on 2026-12-31.

- Sign-in for identity alone is a [limited trial with selected commercial partners](https://developers.openai.com/siwc/quickstart).
- Open-source and locally hosted apps can use it together with [ChatGPT plan usage](https://developers.openai.com/siwc/token-sharing-open-source): people with Plus or Pro pay AI requests from their plan. A paid or remotely hosted app has to fill in OpenAI's interest form.
- Every other app can only ask the person for an API key.
- The client [registers itself at the first sign-in](https://developers.openai.com/siwc/token-sharing-open-source/sign-in), with no client secret and no partner key. The answer comes back to `http://127.0.0.1:port/path`; only the port may change later, and `localhost` does not work instead.
- [Terms](https://openai.com/policies/sign-in-with-chatgpt-terms): use the app's own name; store tokens only locally under the person's control; people must be able to use their plan without paying you; do not pool or pass on their usage; ask before using it in the background; show a privacy notice before processing their data.

**What you have to do** ([flow](https://developers.openai.com/siwc/token-sharing-open-source/sign-in)): nothing to register in advance for an open-source or local app. Choose the app's name, keep a stable ID for each installation, accept the terms and publish a privacy notice.

**Button** ([labels](https://developers.openai.com/siwc/quickstart)):

- "Continue with ChatGPT" or "Sign in with ChatGPT"; in a row of compact buttons, the logo with "ChatGPT".
- Use only [approved OpenAI branding](https://developers.openai.com/siwc/website), as prominent as other sign-in buttons.

## Apple

Pages read on 2026-12-31. The technical flow was **not checked** for this file.

- It needs the Apple Developer Program, 99 USD a year. The [fee waiver](https://developer.apple.com/support/membership-fee-waiver) is only for nonprofits, schools and government bodies that are legal entities, not for individuals.

**What you have to do:** join the Apple Developer Program. Read Apple's developer documentation before planning anything further.

**Button** ([rules](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple)):

- Text only "Sign in with Apple", "Sign up with Apple" or "Continue with Apple". Prefer Apple's own buttons.
- A button of your own uses Apple's logo files. Logo and text are both black or both white, on a black or white background. App Review checks every such button.
- A button with text is rectangular; a button with only the logo can also be round. The text is 43 % of the button's height.
- No smaller than other sign-in buttons, and visible without scrolling.

## Microsoft

Pages read on 2026-12-31.

- The [authorization code flow with PKCE](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow) works for desktop apps; a client secret is only for web apps.
- For a [local redirect address](https://learn.microsoft.com/en-us/entra/identity-platform/reply-url#localhost-exceptions) the port is ignored with `localhost`. Microsoft prefers `127.0.0.1`, which with `http` can only be added in the app manifest.
- The pages read for this file name no fee for registering an app.

**What you have to do** ([steps](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app)):

1. Have an Azure account with an active subscription (there is a free one) and a tenant.
2. In the Microsoft Entra admin center, register the app and choose who can sign in: one organisation, any organisation, personal accounts, or both.
3. Add the redirect address.

**Button** ([rules](https://learn.microsoft.com/en-us/entra/identity-platform/howto-add-branding-in-apps)):

- The Microsoft logo with "Sign in with Microsoft", or "Sign in" where space is short, in a light or dark version.
- Do not change the logo. Do not write "enterprise account" or "corporate account"; say "work or school account".

## Discord

Pages read on 2026-12-31.

- [OAuth2](https://docs.discord.com/developers/topics/oauth2) with PKCE (`S256`) works without a client secret once "Public Client" is on.
- The redirect address must be one registered for the app.
- The pages read for this file name no fee and no review for sign-in.

**What you have to do** ([Developer Portal](https://discord.com/developers/applications)):

1. Create an application.
2. On its OAuth2 page, add the redirect address and enable "Public Client".

**Button** ([brand rules](https://discord.com/branding)):

- Discord publishes no sign-in button.
- Its logo may be used in colour, black or white, unchanged. The symbol alone only where the Discord brand is already clear. Other use needs Discord's permission.

## On iOS

[App Review guideline 4.8](https://developer.apple.com/app-store/review/guidelines/) (read on 2026-12-31): an app that uses a third-party sign-in such as Google's for a person's main account must also offer an equivalent login service that collects only name and email, lets people keep their email private, and does not track them for advertising without consent. There are exceptions, for example for an app that uses only its maker's own account system.
