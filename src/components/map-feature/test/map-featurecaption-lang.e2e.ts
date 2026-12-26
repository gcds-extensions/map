// Backported from MapML.js test/e2e/elements/map-feature/map-featurecaption-lang.test.js.
//
// <map-featurecaption lang>: a feature's <map-featurecaption>s may be in
// different languages, and the one that names the feature (its focus stop's
// aria-label and its tooltip) is the one whose language best suits the
// map's, as for a layer's <map-title lang> (map-layer-title-lang.e2e.ts); of
// several in that language, the first. A caption's language is that of its
// lang attribute or an ancestor's, as in HTML: inline, the layer's, the
// map's or the page's; in a remote document, its <mapml->'s, never the
// page's.
//
// The map's language is the map's lang (?lang), as in the map-link-hreflang
// spec.
import { test, expect, Page } from '@playwright/test';

const FILE = '/test/map-feature/map-featurecaption-lang.html';

// Each feature's name in each map language.
const LANGUAGES: Record<string, { query: Record<string, string>; names: Record<string, string> }> = {
  English: {
    query: {},
    names: {
      tagged: 'Parliament Hill',
      // the page's language
      untagged: 'Rideau Canal',
      // its untagged caption is French, the document's language
      remote: 'Notre-Dame Cathedral Basilica'
    }
  },
  French: {
    query: { lang: 'fr' },
    names: {
      tagged: 'Colline du Parlement',
      // both captions are in the map's language: the first
      untagged: 'Rideau Canal',
      remote: 'Basilique-cathédrale Notre-Dame'
    }
  }
};

async function open(page: Page, query: Record<string, string>) {
  await page.goto(`${FILE}?${new URLSearchParams(query)}`, {
    waitUntil: 'networkidle'
  });
  await page.waitForLoadState('load');
  await page.locator('gcds-ext-map').evaluate((v: any) => v.whenLayersReady());
}

// The aria-label of the element that has focus, through shadow roots.
const focusedName = (page: Page) =>
  page.evaluate(() => {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el?.getAttribute('aria-label') ?? null;
  });

// Focus the feature's stop (its focus()) and return the stop's aria-label
// once it has focus.
async function stopName(page: Page, feature: string) {
  await page.evaluate((feature) => {
    const el =
      feature === 'remote'
        ? document.getElementById('remote').shadowRoot.querySelector('map-feature')
        : document.getElementById(feature);
    el.focus();
  }, feature);
  return focusedName(page);
}

test.describe('<map-featurecaption lang>', () => {
  for (const [language, { query, names }] of Object.entries(LANGUAGES)) {
    test.describe(`${language} map`, () => {
      test.beforeEach(async ({ page }) => open(page, query));

      for (const [feature, name] of Object.entries(names)) {
        test(`The ${feature} feature is named ${name}`, async ({ page }) => {
          await expect.poll(() => stopName(page, feature)).toBe(name);
        });
      }
    });
  }

  test('The tooltip shows the caption in the map language', async ({
    page
  }) => {
    await open(page, LANGUAGES.French.query);
    // Tab onto the map, then onto the feature nearest its centre, as a
    // keyboard user does: the tooltip shows for that, not for focus()
    await page.click('body');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect.poll(() => focusedName(page)).toBe('Colline du Parlement');
    const tooltips = page
      .locator('gcds-ext-map')
      .locator('[role="tooltip"]')
      .filter({ visible: true });
    await expect(tooltips).toHaveCount(1);
    await expect(tooltips).toHaveText('Colline du Parlement');
  });
});
