# Contributing to BloodTheme

Thank you for helping. Contributions are released under the [MIT license](LICENSE).

## In short

1. Open or pick an [issue](https://github.com/BloodApps/BloodTheme/issues) first.
2. Make a branch from the current `main`, called `issue-<number>-<short-name>`, for example `issue-2-themes`.
3. Change one thing, and run `./check.sh`.
4. Open a pull request against `main` with `Closes #<number>`.

## Set up

You need:

- Linux or Windows on an x86-64-v3 processor (roughly: one with AVX2), or a Mac with Apple Silicon (macOS 15 or newer)
- Bash (on Windows: Git Bash) and `curl`
- Clang 16 or newer. Set `BLOOD_CC` if it is not the `clang` on your `PATH`.
- on Windows also `lld-link`, the MSVC C++ Build Tools and the Windows SDK

You do not need to install Blood. `./setup.sh` downloads the version named in `workspace.blood` into `build/`, checks its checksum and prints its folder. To call `blood` yourself:

```sh
export PATH="$(./setup.sh):$PATH"
```

A new Blood version needs a new `toolchain` in `workspace.blood` and new checksums in `setup.sh`. The release lists them in `SHA256SUMS.txt`.

## Checks

`./check.sh` runs the same checks as CI, which runs it on Linux and Windows (macOS is [left out for now](https://github.com/BloodApps/BloodApps.github.io/issues/44)). It fails if:

- a `.blood` file has an error or belongs to no package in `workspace.blood`
- a `package.blood` has no `caps`
- `theme/package.blood` has other than `caps: []`, or has `deps` or `ffi`
- `blood lint` reports a warning
- a test fails

The package in `theme/` keeps `caps: []`, no dependencies and no use of `ui`, so that every app can load it. Add a test for what you add or fix.

## Commits

Commit messages follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/), for example `feat: add a theme` or `docs: explain the setup`.

Commit with your GitHub noreply address (`<id>+<user>@users.noreply.github.com`, shown in your [email settings](https://github.com/settings/emails)):

```sh
git config user.email "<your noreply address>"
```

Never commit private data: names of people, mail addresses, keys or paths of a computer.

## Pull requests

- One topic per pull request. Link the issue with `Closes #<number>`.
- The title has the format of a commit message, because it becomes the commit message on `main`. With a single commit, give that commit the same message.
- Say what changed, why and how you checked it.
- A change that users notice adds a line to [CHANGELOG.md](CHANGELOG.md) under `Unreleased`, which follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

CI must pass. **Only the maintainer merges**, always as a squash merge.
