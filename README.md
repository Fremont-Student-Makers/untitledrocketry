# Untitled Rocketry

Website for **Untitled Rocketry**, the student rocket team of
**[Fremont Student Makers](https://fremontstudentmakers.org)**.

Configured address: **https://untitledrocketry.fremontstudentmakers.org**

Built with Astro, React, and TypeScript. Space Mono is bundled locally. There is no
database or server. Content is stored in small TypeScript files and the site builds to
plain static files.

> The rocket, project, and subteam names are the details supplied for the team. Member
> names, biographies, rocket specifications, and events are intentionally left empty
> until confirmed. Replace the placeholder contact email before publishing.

## The five-minute editing guide

Everything a non-developer normally updates is in `src/content/`:

| To update… | Edit this file |
| --- | --- |
| Email address, parent organization, social metadata | `src/content/site.ts` |
| Subteam names and current or past team members | `src/content/members.ts` |
| Projects | `src/content/projects.ts` |
| Rockets and flight counts | `src/content/rockets.ts` |
| Events | `src/content/events.ts` |
| Latest homepage note | `src/content/notes.ts` |

All records use the same simple pattern: copy one block, paste it beside the others,
and change the values between the quotes. Counts, filters, detail views, and sorting
update automatically.

### Add a team member

In `src/content/members.ts`, add an object inside `members`:

```ts
{
  id: 'member-01',
  name: 'Member Name',
  group: 'Current',          // 'Current' or 'Alumni'
  subteam: 'Error404',
  role: 'Team member',       // optional
  service: '2026 - now',     // optional
  focus: 'Project work',     // optional
  bio: 'A short introduction.' // optional
},
```

Each `id` must be unique. The three subteam names are listed at the top of the same file.
The roster supports both current members and alumni, including past subteams.

### Edit the team's contact details

Open `src/content/site.ts`. The sample email is deliberately marked as a placeholder:

```ts
email: 'untitledrocketry@outlook.com', // TODO: replace with the real team inbox
```

The support form does not send messages through a server. It prepares a draft in the
visitor's email app and copies to this address. Make sure the address is correct before
deployment.

### Add a project

In `src/content/projects.ts`, copy a project block. `status` must be exactly
`'In progress'` or `'Complete'`. Add a `summary`, `lead`, `season`, `description`, or
`note` when those details are ready; those fields are optional.

### Add a rocket

In `src/content/rockets.ts`, copy a vehicle block. `status` must be exactly `'Current'`
or `'Retired'`. Current rockets appear on the homepage and in the archive. Add an
optional `summary`, `season`, `flights`, or `description` when known.

### Add an event

In `src/content/events.ts`, uncomment and edit the example event. Use ISO timestamps with a timezone:

```ts
start: '2027-02-20T17:00:00Z',
end:   '2027-02-20T19:00:00Z',
```

The calendar sorts past and upcoming events. The "Add to calendar" button downloads a
valid `.ics` file. Dates are shown in UTC so the archive stays consistent with the team
calendar.

### Add a homepage update

The latest log in `src/content/notes.ts` is `null` until there is a confirmed update.
Replace it with an object containing `id`, `date`, `title`, and a `paragraphs` array to
show it on the homepage. Set it back to `null` to hide the log.

The cover and directory use typography and simple lines rather than generated artwork.
Their styles are in `src/index.css`.

## Theme

- **Dark mode is the default.**
- The switch in the header stores the visitor's choice in `localStorage` under
  `ur-theme`.
- A tiny inline script applies the saved theme before the first paint, avoiding a flash
  of the wrong colors.
- The palettes live at the top of `src/index.css`. Adjust `--paper`, `--ink`, `--muted`,
  and the panel/line variables to change the visual tone. Print styles always force the
  light palette so pages stay readable on paper.

## Search engine and sharing metadata

These are pre-configured for `https://untitledrocketry.fremontstudentmakers.org`:

- Page title, description, canonical URL, and Open Graph/Twitter sharing image.
- `SportsTeam`, `WebSite`, and `WebPage` structured data identifying Untitled Rocketry
  as a team of **Fremont Student Makers**.
- `public/robots.txt` and `public/sitemap.xml`.
- 1200 × 630 social card at `public/og-untitled-rocketry.jpg`.
- Web manifest and PNG app icons.

If the domain or parent organization ever changes, update `site.url`,
`site.parentOrganization`, `astro.config.mjs`, `public/robots.txt`, `public/sitemap.xml`,
and `public/CNAME` together.

SEO note: search engines generally treat the `#team`, `#projects`, and other hash views
as part of the homepage, rather than as separately indexed pages. For richer per-section
results, the next step would be separate Astro pages at `/team/`, `/projects/`, and so
on. The current structure works reliably on GitHub Pages without server routing.

## Deploy to GitHub Pages

The workflow is already checked in at `.github/workflows/deploy.yml`. It runs
`npx astro build`, uploads `dist/`, and deploys whenever `main` changes. In **Settings
→ Pages**, set the source to **GitHub Actions**; publishing the repository root instead
serves the development shell and does not include the built assets.

1. Create a GitHub repository and push this project to its `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to
   **GitHub Actions**.
3. Go to **Settings → Environments → github-pages** and, if the repository is public,
   add a **Required reviewer** for deployments. (Recommended, but optional.)
4. Run the workflow from the **Actions** tab (or push to `main`). The first deployment
   publishes to a temporary `github.io` address while DNS is set up.
5. In the domain's DNS controls, add:

   | Type | Name | Value |
   | --- | --- | --- |
   | CNAME | `untitledrocketry` | `<github-username>.github.io` |

   DNS changes can take from a few minutes up to 24 hours.

6. After the DNS record resolves, return to **Settings → Pages**, enter
   `untitledrocketry.fremontstudentmakers.org` under **Custom domain**, and save.
   `public/CNAME` is also included, so GitHub Pages keeps this domain after deployments.
7. Enable **Enforce HTTPS** once GitHub has issued the certificate. At first, it may take
   a few minutes to become available.

A custom subdomain is served from the domain root, so no `base` path is needed. Do not
add a `base` setting unless you deploy to a `username.github.io/repository-name` address
without a custom domain.

## Local development

Requires Node.js 22 or newer for the native Astro commands.

```bash
npm ci
npm run dev                           # Astro development server
npm run build                         # Astro static site in dist/
npm run preview                       # preview the Astro production build
npx tsc --noEmit                     # type check

npm run host:dev                      # optional Vite-hosted compatibility shell
npm run host:build                    # generate the shell and run the Vite build
npm run host:preview                  # preview the Vite compatibility build
```

`src/pages/index.astro` owns the document and initial HTML. `src/main.tsx` hydrates the
shared `App` component for navigation, filters, dialogs, forms, and the theme switch.
The checked-in `index.html` is only for the optional Vite compatibility commands. Normal
development, builds, previews, and GitHub Pages deployment use Astro, so the checked-in
shell is not deployed.

## Project map

```text
src/
  content/        ← edit content here
  pages/          Astro document and SEO head
  components/     Layout, pages, interface icons, dialogs
  data.ts         stable import facade plus date/formatting helpers
  types.ts        record shapes and comments
  index.css       theme palettes and responsive styles
public/           images, social card, manifest, favicon, robots, sitemap, CNAME
.github/          GitHub Pages deploy workflow
scripts/          sandbox-compatible pre-render bridge and production browser checks
```

The support form never stores or sends data by itself. Everything is static, so there
is no backend to secure or maintain.
