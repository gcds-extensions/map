// Backported from MapML.js test/e2e/mapml-viewer/mapml-viewer-caption-lang.test.js.
//
// <map-caption lang>: a map's <map-caption>s may be in different languages,
// and the one that names the map (its aria-label, unless the author gave
// one) is the one whose language best suits the map's, as for a layer's
// <map-title lang> (map-layer/test/map-layer-title-lang.e2e.ts): the map's
// language or its prefix, else the same primary language, else a caption in
// no language (as x-default), else English, else the first; of several in
// that language, the first. A caption's language is that of its lang
// attribute or an ancestor's, as in HTML. Only the map's own <map-caption>s
// take part.
//
// What gcds-ext-mapCaption.e2e.ts says of the first caption is true of that
// one: editing it renames the map, editing another doesn't, removing it
// removes the name (removing another doesn't), and a caption added later
// doesn't rename the map, even one in a better language.
//
// The map's language is set as the map-link-hreflang spec sets it: the map's
// lang (?lang), and for a language other than English or French, the locale
// of a <map-options> (?locale).
import { test, expect, Page } from '@playwright/test';

const FILE = '/test/gcds-ext-map/gcds-ext-map-caption-lang.html';
const CAPTIONS = {
  en: "Canada's capitals",
  fr: 'Les capitales du Canada',
  es: 'Las capitales de Canadá'
};

async function open(page: Page, query: Record<string, string>) {
  await page.goto(`${FILE}?${new URLSearchParams(query)}`, {
    waitUntil: 'networkidle'
  });
  await page.waitForLoadState('load');
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.querySelectorAll('gcds-ext-map'), (v: any) =>
        v.whenReady?.()
      )
    )
  );
}

// Long enough for the captions and the map to react to a change (their
// MutationObservers and setTimeout(0)s), before checking they didn't.
const settle = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 100)));

const viewer = (page: Page) => page.locator('body > gcds-ext-map');
const caption = (page: Page, lang: string) =>
  viewer(page).locator(`:scope > map-caption[lang="${lang}"]`);

test.describe('<map-caption lang>', () => {
  for (const [language, query, lang] of [
    ['English', {}, 'en'],
    ['French', { lang: 'fr' }, 'fr'],
    ['Spanish', { lang: 'es', locale: 'es' }, 'es'],
    // none in German: English
    ['German', { lang: 'de', locale: 'de' }, 'en']
  ] as [string, Record<string, string>, string][]) {
    test(`A ${language} map is named by its ${lang} caption`, async ({
      page
    }) => {
      await open(page, query);
      await expect(viewer(page)).toHaveAttribute('aria-label', CAPTIONS[lang]);
    });
  }

  test.describe('In a French map', () => {
    test.beforeEach(async ({ page }) => {
      await open(page, { lang: 'fr' });
      await expect(viewer(page)).toHaveAttribute('aria-label', CAPTIONS.fr);
    });

    test('Changing the French caption changes aria-label', async ({
      page
    }) => {
      await caption(page, 'fr').evaluate((c) => (c.textContent = 'Capitales'));
      await expect(viewer(page)).toHaveAttribute('aria-label', 'Capitales');
    });

    test("Changing the first, English, caption doesn't change aria-label", async ({
      page
    }) => {
      await caption(page, 'en').evaluate((c) => (c.textContent = 'Capitals'));
      await settle(page);
      await expect(viewer(page)).toHaveAttribute('aria-label', CAPTIONS.fr);
    });

    test("Removing the English caption doesn't remove aria-label", async ({
      page
    }) => {
      await caption(page, 'en').evaluate((c) => c.remove());
      await settle(page);
      await expect(viewer(page)).toHaveAttribute('aria-label', CAPTIONS.fr);
    });

    test('Removing the French caption removes aria-label', async ({
      page
    }) => {
      await caption(page, 'fr').evaluate((c) => c.remove());
      await expect(viewer(page)).not.toHaveAttribute('aria-label');
    });
  });

  test("A caption added later doesn't change aria-label", async ({ page }) => {
    await open(page, { lang: 'de', locale: 'de' });
    await expect(viewer(page)).toHaveAttribute('aria-label', CAPTIONS.en);
    // a better match than en for a German map, but too late
    await viewer(page).evaluate((v) => {
      const c = document.createElement('map-caption');
      c.lang = 'de';
      c.textContent = 'Die Hauptstädte Kanadas';
      v.prepend(c);
    });
    await settle(page);
    await expect(viewer(page)).toHaveAttribute('aria-label', CAPTIONS.en);
  });

  // A map created with captions that have no lang of their own.
  async function captioned(page: Page, lang: string) {
    await page.evaluate(async (lang) => {
      const v: any = document.createElement('gcds-ext-map');
      v.id = 'untagged';
      for (const [name, value] of Object.entries({
        projection: 'OSMTILE',
        zoom: '2',
        lat: '30',
        lon: '0',
        lang,
        style: 'width: 300px; height: 300px'
      })) {
        v.setAttribute(name, value);
      }
      v.innerHTML =
        '<map-caption>Capitals</map-caption>' +
        '<map-caption lang="fr">Capitales</map-caption>';
      document.body.appendChild(v);
      await customElements.whenDefined('gcds-ext-map');
      await v.componentOnReady?.();
      await v.whenReady();
    }, lang);
    return page.locator('#untagged');
  }

  test("A caption without lang is in its map's language", async ({ page }) => {
    await open(page, {});
    // both captions are French: the first
    await expect(await captioned(page, 'fr')).toHaveAttribute(
      'aria-label',
      'Capitals'
    );
  });

  test('A caption in no language is the default', async ({ page }) => {
    // lang="": the map's content is in no language, the map in the
    // browser's
    await open(page, { locale: 'de' });
    await expect(await captioned(page, '')).toHaveAttribute(
      'aria-label',
      'Capitals'
    );
  });

  test('A caption in the map language beats the default', async ({ page }) => {
    await open(page, { locale: 'fr' });
    await expect(await captioned(page, '')).toHaveAttribute(
      'aria-label',
      'Capitales'
    );
  });
});
