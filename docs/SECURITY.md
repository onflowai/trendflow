
# onflowai UI dep remediation steps

## 1. Update package.json

Identify vulnerable direct and transitive dependencies using the audit report. Update direct dependencies to verified patched versions, exact-pin security-sensitive packages where appropriate, and use narrowly scoped `overrides` for vulnerable nested dependencies when the parent package cannot be updated safely. Keep major upgrades separate and retain existing application behavior unless testing confirms compatibility.

## 2. Reinstall and verify

**[Mac]** Run these commands from the project root, preferably on a separate Git branch.

### Step 1 — Check versions and existing changes

```bash
node -v
npm -v
git status --short
```

Confirm that Node.js and npm meet your project's requirements. Check for existing changes so you do not accidentally overwrite unrelated work.

**Command breakdown:**

- `node -v` — Prints the installed Node.js runtime version; `-v` means version.
- `npm -v` — Prints the installed npm CLI version.
- `git status --short` — Displays staged, unstaged, and untracked files in a compact format without modifying them.

### Step 2 — Create a security branch

```bash
git switch -c security/dependency-hardening
```

A separate branch isolates dependency changes and makes reverting them easier. If you already have a security branch, continue working on it.

**Command breakdown:**

- `git switch -c security/dependency-hardening` — Creates a new branch named `security/dependency-hardening` and switches to it. The `-c` flag means create.

### Step 3 — Regenerate the lockfile

```bash
npm install --package-lock-only --ignore-scripts
```

Resolve the versions declared in `package.json` and its overrides, then update `package-lock.json` without installing packages into `node_modules`. The `--ignore-scripts` flag prevents lifecycle scripts from executing during this operation.

**Command breakdown:**

- `npm install` — Resolves dependencies using the manifest, including version ranges and overrides.
- `--package-lock-only` — Writes the resolved versions, dependency tree, and integrity hashes to the lockfile instead of populating `node_modules`.
- `--ignore-scripts` — Disables package lifecycle scripts such as `preinstall`, `install`, and `postinstall`, reducing installation-time code execution.

### Step 4 — Preview automatic fixes

```bash
npm audit fix --dry-run --package-lock-only --ignore-scripts
```

Preview the dependency updates npm proposes without applying them. Check that the proposed changes stay within acceptable compatibility boundaries.

**Command breakdown:**

- `npm audit fix` — Attempts to resolve dependencies to versions that address known security advisories.
- `--dry-run` — Simulates the proposed operation without applying the changes.
- `--package-lock-only --ignore-scripts` — Targets dependency resolution in the lockfile and suppresses lifecycle scripts.

### Step 5 — Apply compatible security fixes

```bash
npm audit fix --package-lock-only --ignore-scripts
```

Update vulnerable dependencies where npm can resolve compatible fixes without forcing major upgrades. Review any remaining findings; a nonzero exit code can mean vulnerabilities remain rather than that no fixes were applied.

**Command breakdown:**

- `npm audit fix` — Applies compatible remediation where possible; without `--force`, npm does not intentionally install out-of-range major updates to direct dependencies.
- `--package-lock-only` — Applies the resolution changes to the lockfile without updating `node_modules`.
- `--ignore-scripts` — Prevents package lifecycle scripts from running.

### Step 6 — Check the security report

```bash
npm audit
npm audit --omit=dev
```

The first command checks the full dependency tree; the second excludes development-only dependencies. Prioritize vulnerabilities that can reach the browser, serverless functions, or CI/CD, but remember that dependency classification alone does not prove runtime exposure.

**Command breakdown:**

- `npm audit` — Queries the npm registry's advisory data against the resolved dependency tree and reports affected packages, severity, and possible fixes.
- `npm audit --omit=dev` — Performs the audit while omitting development-only packages. It does not uninstall them or prove which code is actually deployed.

### Step 7 — Verify nested dependencies and lockfile changes

```bash
npm ls axios prismjs websocket-driver cross-spawn proxy-addr \
  --all --package-lock-only

git diff -- package.json package-lock.json
```

The first command shows resolved dependency versions and whether the intended overrides took effect, even before installation. The second lets you inspect changes to the manifest and lockfile before trusting the new dependency tree.

**Command breakdown:**

- `npm ls` — Lists dependency versions and their parent-child relationships. The five package names filter the output to the dependencies we want to investigate.
- `--all` — Displays nested dependencies throughout the tree, not just direct dependencies.
- `--package-lock-only` — Reads resolved versions from the lockfile rather than the installed packages.
- The trailing backslash (`\`) continues the shell command on the next line.
- `git diff -- package.json package-lock.json` — Shows unstaged edits to those two files; `--` separates Git options from filenames.

### Step 8 — Install without lifecycle scripts

```bash
npm ci --ignore-scripts
```

Perform a clean, reproducible installation from the reviewed lockfile without executing dependency lifecycle scripts. Some native packages or development tools may require approved setup scripts to function.

**Command breakdown:**

- `npm ci` — Removes any existing `node_modules` and installs the exact dependency tree recorded in `package-lock.json`. It fails if the manifest and lockfile disagree rather than rewriting them.
- `--ignore-scripts` — Skips installation lifecycle scripts while dependencies are installed.

### Step 9 — Verify package signatures

```bash
npm audit signatures
```

Check available registry signatures and provenance attestations for installed packages. Investigate missing or invalid signatures before proceeding; valid signatures establish integrity and provenance, not that a package is necessarily safe.

**Command breakdown:**

- `npm audit signatures` — Checks cryptographic registry signatures and available provenance attestations for installed packages. Unlike ordinary `npm audit`, it verifies package integrity and origin rather than matching known vulnerabilities.

### Step 10 — Complete the installation

```bash
npm ci
```

After reviewing the dependency tree and any necessary lifecycle scripts, reinstall from the exact locked versions with normal installation behavior. This may execute dependency scripts, so only proceed with a reviewed, trusted tree; if the scripts are not needed, keep the scripts-disabled installation.

**Command breakdown:**

- `npm ci` — Performs another clean installation using the same exact lockfile. Unlike Step 8, this command allows lifecycle scripts under normal npm configuration, enabling any required native binaries or setup tasks.

### Step 11 — Confirm installed dependencies

```bash
npm ls --depth=0
npm audit
```

Confirm the actual installed direct dependency versions and detect dependency tree issues. Recheck the security findings before running the application.

**Command breakdown:**

- `npm ls --depth=0` — Lists installed direct dependencies only; zero means do not expand their nested dependency trees.
- `npm audit` — Rechecks the resolved tree against known security advisories after installation.

### Step 12 — Test the production build

```bash
npm run build
```

Build the production React application and its email templates. This catches compilation errors and dependencies that no longer work with your build tooling.

**Command breakdown:**

- `npm run build` — Executes the `build` entry from `package.json` scripts. In this application it runs the CRA production build and, if successful, compiles the email templates through `build:emails`.

### Step 13 — Run automated tests

```bash
CI=true npm test -- --watchAll=false
```

Run the CRA test suite once instead of leaving Jest in watch mode. Check for regressions introduced by dependency updates and overrides.

**Command breakdown:**

- `CI=true` — Sets the CI environment variable for this command, enabling continuous-integration behavior in CRA/Jest.
- `npm test` — Runs the `test` script defined in `package.json`.
- `--` — Tells npm to forward the following argument to the underlying test runner.
- `--watchAll=false` — Disables watch mode so Jest runs the tests and exits.

### Step 14 — Test the local application

```bash
npm run dev
```

Start the Netlify development environment with the frontend and configured functions. Test authentication, payments in test mode, bookings, emails, routing, and existing styling.

**Command breakdown:**

- `npm run dev` — Executes the manifest's `dev` script, which is `netlify dev` in this application. It starts the local development server and Netlify's configured function and routing emulation.

### Step 15 — Commit the verified dependency changes

```bash
git add package.json package-lock.json
git commit -m "fix: remediate npm dependency vulnerabilities"
```

Commit the manifest and lockfile together once the build, tests, and manual checks pass. Use `npm ci` in CI/CD so builds reproduce the reviewed dependency tree.

**Command breakdown:**

- `git add package.json package-lock.json` — Stages the current contents of both dependency files for the next commit.
- `git commit -m "fix: remediate npm dependency vulnerabilities"` — Records all staged changes in a local Git commit. The `-m` flag supplies the commit message directly; make sure no unrelated changes are staged.

## 3. Main security mitigations and risks

| Risk | Mitigation |
| --- | --- |
| Vulnerable direct dependencies | Upgrade to patched versions and verify release notes. |
| Vulnerable transitive dependencies | Update the parent dependency or apply a narrowly scoped, tested override. |
| Malicious npm releases | Exact-pin sensitive dependencies; inspect lockfile changes and provenance. |
| Malicious installation scripts | Initially use `--ignore-scripts`; only allow required, reviewed lifecycle scripts. |
| Newly published packages | On npm versions supporting it, consider `min-release-age=7` in `.npmrc`; review urgent security fixes separately so the delay does not leave vulnerable packages installed. |
| Non-reproducible builds | Commit the lockfile and use `npm ci` instead of regenerating it during CI. |
| Credential theft | Keep CI and local credentials least-privileged; revoke and rotate exposed tokens if a compromised package was executed. |
| Deprecated build tooling | Plan migration to maintained tooling rather than forcing incompatible overrides into legacy packages. |

### Avoid

- `npm audit fix --force` — may introduce breaking upgrades or unexpected downgrades.
- `npm install --force` or `--legacy-peer-deps` — can conceal compatibility problems.
- Deleting a reviewed lockfile unnecessarily — loses controlled dependency resolutions.
- Treating a zero-vulnerability audit as proof of security — newly compromised packages may not yet have published advisories.
- Deploying after dependency updates without testing application functionality.

**Flag breakdown:**

- `--force` — Relaxes npm's protective constraints, including allowing `npm audit fix` to install updates outside declared dependency ranges.
- `--legacy-peer-deps` — Ignores peer-dependency contracts while building the dependency tree, rather than resolving the incompatibility.
- `min-release-age=7` — On supported npm versions, restricts resolution to releases at least seven days old. It reduces exposure to newly published malicious versions but can also delay a legitimate security patch.

### References

- [npm audit](https://docs.npmjs.com/cli/commands/npm-audit/)
- [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/)
- [npm overrides](https://docs.npmjs.com/cli/configuring-npm/package-json/#overrides)
- [npm release-age configuration](https://docs.npmjs.com/cli/using-npm/config/#min-release-age)
- [npm provenance verification](https://docs.npmjs.com/viewing-package-provenance/)
- [CISA: Axios npm supply-chain compromise](https://content.govdelivery.com/accounts/USDHSCISA/bulletins/413c7a5)
