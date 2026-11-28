import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createServer, preview } from 'vite';

const production = await preview({ logLevel: 'silent', preview: { host: '127.0.0.1', port: 0 } });
const base = `http://127.0.0.1:${production.httpServer.address().port}`;
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const errors = [];
const titles = {
  '': 'Untitled Rocketry | Fremont Student Makers Rocket Team',
  team: 'The Team | Untitled Rocketry',
  projects: 'Projects | Untitled Rocketry',
  rockets: 'Rocket Archive | Untitled Rocketry',
  events: 'Field Calendar | Untitled Rocketry',
  support: 'Support the Team | Untitled Rocketry',
};

function watch(page) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
}

async function go(page, origin, route = '') {
  await page.goto(`${origin}/#/${route}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(title => document.title === title, titles[route] ?? 'Page not found | Untitled Rocketry');
  await page.evaluate(() => document.fonts.ready);
}

async function closeDialog(page) {
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'detached' });
}

async function checkOverflow(page, label) {
  const size = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  assert(size.scroll <= size.client + 1, `${label} overflow: ${JSON.stringify(size)}`);
}

let dev;
try {
  await mkdir('.test-output', { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  watch(page);

  await go(page, base);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  assert(await page.evaluate(() => document.fonts.check('700 20px "Space Mono"')));
  assert.deepEqual(await page.locator('.fleet-name').allTextContents(), ['Kronos', 'Scylla', 'Astrea', 'Archeon']);
  await page.locator('.fleet-link').first().click();
  await page.getByRole('dialog').getByRole('heading', { name: 'Kronos', exact: true }).waitFor();
  await page.getByRole('dialog').getByText('Current', { exact: true }).waitFor();
  await closeDialog(page);
  await page.screenshot({ path: '.test-output/home-desktop.png', fullPage: true });

  await page.getByRole('switch', { name: 'Dark mode' }).click();
  assert.equal(await page.evaluate(() => localStorage.getItem('ur-theme')), 'light');
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  assert.equal(await page.evaluate(() => localStorage.getItem('ur-theme')), 'dark');
  assert.equal(await page.locator('footer a[href="https://fremontstudentmakers.org"]').count(), 1);

  const html = await (await page.request.get(base)).text();
  for (const text of ['rel="canonical" href="https://untitledrocketry.fremontstudentmakers.org/"', 'og:image', 'application/ld+json', 'Kronos', 'Scylla', 'Astrea', 'Archeon']) assert(html.includes(text), `Missing homepage or SEO content: ${text}`);
  assert(!html.includes('Meridian'), 'Old sample rocket remains in the homepage');
  for (const path of ['/sitemap.xml', '/robots.txt', '/og-untitled-rocketry.jpg', '/site.webmanifest']) assert.equal((await page.request.get(`${base}${path}`)).status(), 200, `Missing ${path}`);
  console.log('Homepage fleet, theme persistence, nonprofit credit, and SEO: PASS');

  await go(page, base, 'team');
  assert.deepEqual(await page.locator('.subteams-list li span:last-child').allTextContents(), ['Error404', 'To Be Determined (TBD)', 'Not Found']);
  assert.equal(await page.locator('.member-row').count(), 0);
  await page.getByText('Current team members will be added here soon.').waitFor();
  await page.getByRole('button', { name: /^Alumni/ }).click();
  await page.getByText('Alumni will be added here soon.').waitFor();
  await page.getByRole('searchbox').fill('Error404');
  await page.getByRole('button', { name: 'Clear search' }).click();
  assert.equal(await page.getByRole('searchbox').inputValue(), '');
  console.log('Three subteams and honest empty roster states: PASS');

  await go(page, base, 'projects');
  assert.deepEqual(await page.locator('.record-row-name').allTextContents(), ['High Power Certification', 'H-135 Challenge']);
  await page.getByRole('button', { name: /H-135 Challenge/ }).click();
  await page.getByRole('dialog').getByRole('heading', { name: 'H-135 Challenge' }).waitFor();
  await closeDialog(page);
  await page.getByRole('group', { name: 'Project status' }).getByRole('button', { name: /^Complete/ }).click();
  assert.equal(await page.locator('.record-row').count(), 0);
  await page.getByRole('button', { name: 'View all projects' }).click();
  assert.equal(await page.locator('.record-row').count(), 2);

  await go(page, base, 'rockets');
  assert.deepEqual(await page.locator('.record-row-name').allTextContents(), ['Kronos', 'Scylla', 'Astrea', 'Archeon']);
  await page.getByRole('button', { name: /Astrea/ }).click();
  await page.getByRole('dialog').getByRole('heading', { name: 'Astrea' }).waitFor();
  await closeDialog(page);
  await page.getByRole('group', { name: 'Vehicle collection' }).getByRole('button', { name: /^Retired/ }).click();
  assert.equal(await page.locator('.record-row').count(), 0);
  await page.getByRole('button', { name: 'View all rockets' }).click();
  assert.equal(await page.locator('.record-row').count(), 4);
  await page.goBack();
  await page.getByRole('heading', { name: 'Projects', exact: true }).waitFor();
  console.log('Current projects, fleet details, filters, and browser history: PASS');

  await go(page, base, 'events');
  assert.equal(await page.locator('.event-row').count(), 0);
  await page.getByRole('button', { name: 'Browse past events' }).click();
  await page.getByRole('button', { name: 'View upcoming events' }).waitFor();
  await go(page, base, 'support');
  await page.getByRole('button', { name: /Mentorship/ }).click();
  assert.equal(await page.getByLabel('Enquiry topic', { exact: true }).inputValue(), 'Mentorship');
  await page.getByLabel('Your name').fill('Test Member');
  await page.getByLabel('Email address').fill('member@example.com');
  await page.getByLabel('Message', { exact: true }).fill('I would like to mentor the team.');
  await page.getByRole('button', { name: 'Prepare email draft' }).click();
  await page.getByRole('dialog').getByRole('heading', { name: 'Ready to send.' }).waitFor();
  assert((await page.getByRole('link', { name: 'Open email app' }).getAttribute('href')).startsWith('mailto:untitledrocketry@outlook.com?'));
  await page.getByRole('button', { name: 'Copy draft', exact: true }).click();
  assert((await page.evaluate(() => navigator.clipboard.readText())).includes('I would like to mentor the team.'));
  await page.getByRole('button', { name: 'Edit message' }).click();
  assert.equal(await page.getByLabel('Your name').inputValue(), 'Test Member');
  console.log('Empty calendar and support email draft: PASS');

  await page.setViewportSize({ width: 390, height: 844 });
  await go(page, base);
  await page.screenshot({ path: '.test-output/home-mobile.png', fullPage: true });
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Team', exact: true }).click();
  await page.getByRole('heading', { name: 'The team', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Menu' }).getAttribute('aria-expanded'), 'false');
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await page.getByRole('switch', { name: 'Dark mode' }).click();
    for (const width of [320, 390, 700, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ['', 'team', 'projects', 'rockets', 'events', 'support']) {
        await go(page, base, route);
        await checkOverflow(page, `${theme} ${width}px /${route}`);
      }
    }
  }
  await go(page, base, 'missing-record');
  await page.getByRole('link', { name: 'Return to the index' }).click();
  await page.getByRole('heading', { name: 'UNTITLED ROCKETRY', exact: true }).waitFor();
  await context.close();
  console.log('Mobile navigation, both responsive themes, and fallback: PASS');

  // Inject test-only records into the dev server to verify future additions
  // without publishing invented people, rockets, or events.
  dev = await createServer({ logLevel: 'silent', server: { host: '127.0.0.1', port: 0 } });
  await dev.listen();
  const devBase = `http://127.0.0.1:${dev.httpServer.address().port}`;
  const fixture = await browser.newContext({ viewport: { width: 1024, height: 850 }, acceptDownloads: true });
  await fixture.route('**/src/content/members.ts*', route => route.fulfill({ contentType: 'application/javascript', body: `
    export const subteams = ['Error404', 'To Be Determined (TBD)', 'Not Found'];
    export const members = [
      { id: 'test-current', name: 'Current Fixture', group: 'Current', subteam: 'Error404' },
      { id: 'test-alumni', name: 'Alumni Fixture', group: 'Alumni', subteam: 'Not Found', role: 'Former member' }
    ];
  ` }));
  await fixture.route('**/src/content/rockets.ts*', route => route.fulfill({ contentType: 'application/javascript', body: `
    export const vehicles = [
      { id:'kronos', name:'Kronos', status:'Current' },
      { id:'scylla', name:'Scylla', status:'Current' },
      { id:'astrea', name:'Astrea', status:'Current' },
      { id:'archeon', name:'Archeon', status:'Current' },
      { id:'test-retired', name:'Archived Fixture', status:'Retired', season:'2021', flights:'2 test flights' }
    ];
  ` }));
  await fixture.route('**/src/content/projects.ts*', route => route.fulfill({ contentType: 'application/javascript', body: `
    export const projects = [
      { id:'high-power-certification', name:'High Power Certification', status:'In progress', summary:'Certification work.' },
      { id:'h-135-challenge', name:'H-135 Challenge', status:'In progress', summary:'Challenge work.' },
      { id:'test-complete', name:'Completed Fixture', status:'Complete', lead:'Test Lead', note:'Test note.' }
    ];
  ` }));
  await fixture.route('**/src/content/events.ts*', route => route.fulfill({ contentType: 'application/javascript', body: `
    export const events = [
      { id:'test-future', name:'Future Fixture', start:'2099-01-15T14:00:00Z', end:'2099-01-15T16:00:00Z', location:'Test workshop', kind:'Team session', summary:'Test event.', details:'Fixture details.' },
      { id:'test-past', name:'Past Fixture', start:'2020-01-15T14:00:00Z', end:'2020-01-15T16:00:00Z', location:'Test workshop', kind:'Team session', summary:'Past event.', details:'Fixture details.' }
    ];
  ` }));
  const fixturePage = await fixture.newPage();
  watch(fixturePage);
  await go(fixturePage, devBase, 'team');
  assert.equal(await fixturePage.locator('.member-row').count(), 1);
  await fixturePage.getByRole('searchbox').fill('Error404');
  assert.equal(await fixturePage.locator('.member-row').count(), 1);
  await fixturePage.locator('.member-row').click();
  await fixturePage.getByRole('dialog').getByRole('heading', { name: 'Current Fixture' }).waitFor();
  await fixturePage.getByRole('dialog').getByText('Error404', { exact: true }).waitFor();
  await closeDialog(fixturePage);
  await fixturePage.getByRole('searchbox').clear();
  await fixturePage.getByRole('button', { name: /^Alumni/ }).click();
  await fixturePage.getByRole('button', { name: /Alumni Fixture/ }).waitFor();

  await go(fixturePage, devBase, 'projects');
  await fixturePage.getByRole('group', { name: 'Project status' }).getByRole('button', { name: /^Complete/ }).click();
  await fixturePage.getByRole('button', { name: /Completed Fixture/ }).click();
  await fixturePage.getByRole('dialog').getByText('Test Lead').waitFor();
  await closeDialog(fixturePage);
  await go(fixturePage, devBase, 'rockets');
  await fixturePage.getByRole('group', { name: 'Vehicle collection' }).getByRole('button', { name: /^Retired/ }).click();
  await fixturePage.getByRole('button', { name: /Archived Fixture/ }).click();
  await fixturePage.getByRole('dialog').getByText('2 test flights').waitFor();
  await closeDialog(fixturePage);

  await go(fixturePage, devBase, 'events');
  await fixturePage.getByRole('button', { name: /Future Fixture/ }).click();
  const downloadPromise = fixturePage.waitForEvent('download');
  await fixturePage.getByRole('button', { name: 'Add to calendar' }).click();
  const download = await downloadPromise;
  assert(download.suggestedFilename().endsWith('.ics'));
  const calendar = await readFile(await download.path(), 'utf8');
  assert(calendar.includes('BEGIN:VEVENT') && calendar.includes('DTSTART:20990115T140000Z'));
  await closeDialog(fixturePage);
  await fixturePage.getByRole('button', { name: /^Past/ }).click();
  await fixturePage.getByRole('button', { name: /Past Fixture/ }).waitFor();
  await fixture.close();
  console.log('Test-only member, alumni, archived rocket, completed project, and calendar records: PASS');

  assert.deepEqual(errors, [], `Browser errors: ${JSON.stringify(errors)}`);
  console.log('No browser errors. All checks passed.');
} finally {
  if (dev) await dev.close();
  await browser.close();
  production.httpServer.closeAllConnections();
  await new Promise(resolve => production.httpServer.close(resolve));
}