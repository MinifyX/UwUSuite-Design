# Governance

The suite has one maintainer and ten apps using the system. The large systems have teams for this. What they learned
still scales down.

## Lifecycle

| Status         | Meaning                                                 | Allowed in app releases              |
| -------------- | ------------------------------------------------------- | ------------------------------------ |
| `experimental` | API may change in any minor                             | no, only behind a feature flag       |
| `beta`         | API meant to be stable, changes come with a changelog   | yes                                  |
| `stable`       | breaking changes only in a major                        | yes                                  |
| `deprecated`   | alias, console warning in dev builds, codemod available | yes, for at least two minor versions |

Primer has worked this way for years. The status sits in the TypeScript export (`/** @status beta */`) and in the
styleguide.

## Versions

- **Take SemVer seriously:** a token rename is a breaking change, even if it is "only CSS". In 1.x such changes came in
  minor versions.
- **A major at most once a year,** with a codemod and a migration page. Polaris and Carbon show that products stop
  following more frequent majors.
- **A bot checks every app weekly** for being more than two minor versions behind, as long as apps consume tarball URLs.

## Contributions

- **Rule of three:** a pattern in three apps becomes a package proposal.
- **Proposal as an issue from a template:** the problem, where it occurs today (screenshots from the apps), states,
  keyboard, copy. Atlassian and Polaris use similar templates.
- **Record decisions:** `docs/decisions/NNNN-title.md` (ADR). Why there is one accent, why cards have no shadow. Without
  the reason, every rule gets reopened after two years.

## Quality, automated

| Check                                                    | New in 2.0 | Catches                                                       |
| -------------------------------------------------------- | ---------- | ------------------------------------------------------------- |
| Contrast over all pairs and themes                       | no, stays  | weak text                                                     |
| Simulated colour vision deficiency for `chart-*`, status | yes        | series that cannot be told apart                              |
| Screenshot diff per component × theme × density          | yes        | unintended visual changes                                     |
| `@uwusuite/lint` in every app                            | yes        | raw colours, primitives in components, level-3 styles in apps |
| Generated files unchanged                                | yes        | hand edits in `tokens.css`                                    |
| `axe` in component tests                                 | yes        | missing names and roles                                       |

## Measuring

Once per release a script writes the **adoption report**: per app the package version, own UI components, raw colours,
direct icon imports and level-0 violations (kaomoji in security dialogs). It lives in the styleguide. Goal for 2.0:
every app on the same minor version, zero raw colours.
