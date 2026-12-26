# M2 Guide: Live on the Cloud

Companion to [tasks.md](../tasks.md). The site is already at <https://ryosuke-website.vercel.app>. M2 is about making the path from your computer to that site **safe and automatic**. You do the steps; each one says what you should see.

## The workflow

```text
your computer                 GitHub                              Vercel
─────────────                 ──────                              ──────
main ─▶ new branch
        edit, check, commit
        push ───────────────▶ open a pull request ──────────────▶ preview URL
                              CI runs the checks
                              read the diff, look at the preview
                              merge into main ──────────────────▶ live site
fetch ◀────────────────────── main has your change
```

Every change to the site, from a typo to a blog, goes around this loop.

## Key terms

### Git and GitHub

| Term | Meaning | In this project |
|---|---|---|
| Repository | The project and its full history | `RyosukeWebsite` |
| Branch | A separate line of work | `fix/ci-typegen` |
| Commit | A saved step with a message | What you make in task 1 |
| Push / fetch | Send commits to GitHub / download the newest ones | `git push`, `git fetch` |
| `origin/main` | `main` as it is on GitHub | Your local `main` can be older |
| Pull request (PR) | A request to merge a branch, with its diff and check results | Where you review your own work |
| Merge | Add the branch's commits to `main` | This triggers a live deploy |
| Revert | A new commit that undoes an old one | The safe way to undo a merge |
| Branch protection (ruleset) | Rules GitHub enforces on a branch | Task 3 |

### CI/CD

| Term | Meaning | In this project |
|---|---|---|
| CI (continuous integration) | Test every change automatically | `.github/workflows/ci.yml` |
| CD (continuous deployment) | Publish every merged change automatically | Vercel |
| Workflow / job / step | The file / a group run on one machine / one command | `CI` / `frontend` / `npm run lint` |
| Runner | The fresh machine a job runs on | `ubuntu-latest`; it has none of your local files |
| Required check | A job that must pass before a merge | `backend`, `frontend`, `docker` |

### Hosting

| Term | Meaning | In this project |
|---|---|---|
| Build | Turn source code into files a browser can use | `npm run build` |
| Deployment | One built version placed on a server | Vercel keeps a list of them |
| Preview / production | A temporary copy for a PR / the site visitors see | A PR's own URL / `ryosuke-website.vercel.app` |
| Rollback | Put an earlier deployment back | In the Vercel dashboard |
| CDN | Servers around the world that keep copies of the pages | Built into Vercel |
| HTTPS / TLS certificate | Encrypts traffic and proves which site it is | Vercel manages it |
| DNS | Turns a name into a server's address | Needed for your own domain (task 6) |
| Environment variable | A setting kept outside the code | None needed yet |

## Tasks

### 1. Make CI pass

**Why.** CI has never passed. `tsc` runs before Next.js has generated its types, so it cannot find `LayoutProps`. On your computer those types are left over from earlier builds, which hides the problem. This is the classic "works on my machine" bug.

Start a branch from the newest `main` on GitHub. Your uncommitted guide files come along:

```powershell
git fetch
git switch --no-track -c fix/ci-typegen origin/main
```

Edit `.github/workflows/ci.yml`. In the `frontend` job, add the middle line:

```yaml
      - run: npm run lint
      - run: npx next typegen
      - run: npx tsc --noEmit
```

Edit `scripts/check.py` so the local check runs the same steps:

```python
        [("frontend", "npx next typegen"), ("frontend", "npx tsc --noEmit"), ("frontend", "npm run build")],
```

Fix the vulnerable development packages. Do not add `--force`, which may install breaking versions:

```powershell
npm audit fix --prefix frontend
```

Check, read your own diff, then publish the branch:

```powershell
python scripts/check.py
git diff
git add .github/workflows/ci.yml scripts/check.py frontend/package.json frontend/package-lock.json dev/specs/003-cloud-deployment
git commit -m "Generate Next.js types before the type check in CI"
git push -u origin fix/ci-typegen
gh pr create --fill
gh pr checks --watch
```

If the last command says no checks are reported, wait a few seconds and run it again.

**You should see** `backend`, `frontend` and `docker` pass. `docker` only starts after the other two, so it may fail for a new reason. If so, read the log before changing anything:

```powershell
gh run view --log-failed
```

Merge on GitHub only when all three pass.

### 2. Turn off GitHub Pages

**Why.** Pages publishes a second website from this repository, separate from Vercel. It includes the planning documents in `dev/`. One project needs one live site.

GitHub → **Settings → Pages** → set the source to **None**, or choose **Unpublish site**.

**You should see** a 404 at `ryosuke-kawashima-career.github.io/RyosukeWebsite`. It can take a few minutes. The repository itself stays public, so its files are still readable on GitHub.

### 3. Protect `main`

**Why.** Vercel deploys every merge, even when CI fails. This rule makes CI a real gate. Do it after task 1, or no PR can be merged.

GitHub → **Settings → Rules → Rulesets → New branch ruleset**:

1. Name it `Protect main`, set enforcement to **Active**, and target the **default branch**.
2. Turn on **Require a pull request before merging**. Set **required approvals to 0**: you work alone and cannot approve your own PR.
3. Turn on **Require status checks to pass** and add `backend`, `frontend` and `docker`.
4. Keep **Block force pushes** on. Save.

**You should see** `main` marked as protected. Task 4 proves that it works.

### 4. Prove the loop

**Why.** A safety rule you have not seen working is only a hope.

```powershell
git fetch
git switch --no-track -c content/add-post-note origin/main
```

In `frontend/src/content/linkedin.ts`, add a real `note` to one post. Then add a deliberate mistake to the same entry: change `title:` to `titel:`. Commit, push and open a PR.

| Step | You should see |
|---|---|
| Open the PR with the mistake | `frontend` fails and the merge button is blocked |
| Fix `titel`, commit, push again | The same PR updates and all checks pass |
| Open the preview link from Vercel in the PR | Your note is there, but not on the live site |
| Merge | Within a few minutes the note is on the live site |

The preview link may ask you to log in to Vercel. That is its default protection for previews.

### 5. Write it down

Add the live URL and the "how to publish" steps to `README.md`, through a PR. Practice explaining the loop in your own words.

### 6. Custom domain (optional)

1. Choose and buy a domain. Check the **renewal** price as well as the first year.
2. In Vercel, open the project → **Settings → Domains** and add it.
3. Create the DNS records Vercel shows at the company where you bought it.
4. Wait. DNS changes can take from minutes to a day or two. Vercel then creates the certificate.

## If something goes wrong

| Problem | Do this |
|---|---|
| CI fails | Open the failed job and read the **first** error; later ones often follow from it |
| CI fails but your computer passes | Look for something only your computer has: generated files, an installed tool, a `.env` |
| The preview is wrong | Do not merge. Push a fix to the same branch |
| The live site is broken | On GitHub, open the merged PR → **Revert** → merge the new PR. For a faster fix, roll back in Vercel first, then revert |
| You committed to `main` by mistake | Do not push. Create a branch from where you are; the commit goes with it |

## M2 is finished when

- [ ] All three CI jobs pass on `main`
- [ ] `main` cannot take a change that fails CI (DP-04)
- [ ] A PR showed its change on a preview URL (DP-03)
- [ ] A merge reached the live site with no manual step (DP-02)
- [ ] `README.md` has the live URL and the publishing steps

## Check your understanding

1. Why did CI find a bug that your computer did not?
2. What is the difference between CI and CD here, and which tool does each?
3. Why must task 1 come before task 3?
4. A bad change is live. Why is "revert" safer than deleting the commit?
