# Registry

Until now the apps install the release tarball by URL. That works without any account, but every
app pins a long URL and `pnpm update` cannot see new versions. From 1.23 the release workflow can
also publish to npmjs.org as `@uwusuite/design`; the tarball stays on every GitHub release.

## Why npmjs.org and not GitHub Packages

GitHub Packages needs a token even to install a public package, on every machine and in every
app's CI. npmjs.org installs public packages without one. Publishing uses npm's trusted
publishing (OIDC from this workflow) with provenance, so no long-lived token stays in the repo.

## Switching it on (once, by the owner)

1. Create the organisation `uwusuite` on npmjs.com (free for public packages), with two-factor
   authentication on.
2. For the very first version: create a granular access token that may publish `@uwusuite/*`,
   store it as the repository secret `NPM_TOKEN`.
3. Set the repository variable `NPM_PUBLISH` to `true`.
4. Release as usual (`pnpm release`). The workflow publishes the same tarball it attaches to the
   GitHub release, with provenance. Pre-releases get the dist-tag `next`.
5. On npmjs.com, package settings → Trusted publishing: add `MinifyX/UwUSuite-Design`, workflow
   `release.yml`. Then delete the secret `NPM_TOKEN` and the token itself.

## In the apps

```json
"@uwusuite/design": "^1.23.0"
```

replaces the tarball URL. The lockfile then records `registry.npmjs.org`; nothing else changes.
