# UNESCO World Heritage Sites in the US

A deliberately small Astro + Vue site for practicing **build → test → deploy**.

- `src/pages/index.astro` lists every US World Heritage Site. It's rendered at **build time** into plain HTML.
- `src/components/NearestSites.vue` is a Vue **island** that shows the 3 sites closest to you.
- `src/lib/nearest.js` does the distance math. It's pure functions, so it's easy to test.
- `src/lib/location.js` works out where the visitor is. Next week, this is the only file that changes.

## 0. Setup

```bash
npm install
npm run dev          # http://localhost:4321  (for developing only)
```

## 1. Build

```bash
npm run build        # creates dist/
ls dist dist/_astro  # just HTML, JS and CSS files
npm run preview      # serve dist/ at http://localhost:4321
```

Open `dist/index.html` in an editor. The whole table is already there. The only JavaScript is the Vue island.

## 2. Test

### Unit and component tests (Vitest)

```bash
npm test             # run once
npm run test:watch   # re-run every time you save
```

- `tests/nearest.test.js` tests the math functions.
- `tests/NearestSites.test.js` mounts the Vue component, picks a city, clicks the button, and fakes `getLocation()` with `vi.mock`.

Try this: change `EARTH_RADIUS_MILES` in `nearest.js` and watch the tests fail.

### End-to-end tests (Cypress)

Cypress tests the **built** site in a real browser:

```bash
npm run build
npm run preview      # terminal 1
npm run cy:open      # terminal 2: interactive runner
# or, all in one, headless:
npm run e2e
```

`cypress/e2e/home.cy.js` includes a test that fakes the browser's geolocation, so there's no permission popup.

## 3. Deploy (by hand)

1. Make sure you can log in without a password: `ssh yourusername@yourhost.example.com`
2. Edit the three variables at the top of `deploy.sh`.
3. Run:

```bash
chmod +x deploy.sh
./deploy.sh --dry-run   # preview what will change
./deploy.sh             # deploy for real
```

> **Careful:** `--delete` removes files on the server that aren't in `dist/`. Point `DEPLOY_PATH` at the folder for *this* site only.

## 4. Automate it (GitHub Actions)

`.github/workflows/deploy.yml` runs the same steps on every push:

| Step | You'd type |
|---|---|
| Install | `npm ci` |
| Build | `npm run build` |
| Unit tests | `npm test` |
| E2E tests | `npm run e2e` |
| Deploy (push to `main` only) | `./deploy.sh` (via [`burnett01/rsync-deployments`](https://github.com/marketplace/actions/rsync-deployments-action)) |

Add these under **Settings → Secrets and variables → Actions**:

| Secret | Example |
|---|---|
| `SSH_PRIVATE_KEY` | the full contents of your *private* key file (for example `~/.ssh/id_ed25519`) |
| `DEPLOY_HOST` | `yourhost.example.com` |
| `DEPLOY_USER` | `yourusername` |
| `DEPLOY_PATH` | `public_html` |

Tip: create a separate key just for deploying (`ssh-keygen -t ed25519 -f deploy_key`), add `deploy_key.pub` to the server's `~/.ssh/authorized_keys`, and put `deploy_key` in the secret.

Pull requests run build and tests but **don't** deploy.

## Notes

- **Geolocation needs HTTPS.** Browsers only allow "Use my location" on `https://` pages (or `localhost`). If your site is served over plain `http://`, the button shows the error message. The city picker still works.
- Coordinates are approximate. Sites with several locations use one representative point.
- If your server uses a non-standard SSH port, add `-e "ssh -p 2222"` to the rsync command in `deploy.sh`, and uncomment `remote_port` in the workflow.
- If your deploy key has a passphrase, add a `SSH_KEY_PASSPHRASE` secret and pass it to the action as `remote_key_pass`.
