---
name: map-caption-markup
metadata:
  package: "@gcds-extensions/map"
description: Tells you how to correctly create and edit the markup for a <map-caption> element. Use it when generating MapML output markup in an HTML page, especially when generating a `<gcds-ext-map>` element, to describe the map's purpose, if possible and known.
---

This element is especially important for screen reader users to understand the purpose or subject 
of a map. It is like 'alt-text' for a map.  It is a best practice to always include a good descriptive but short map caption in a map viewer.

The `<map-caption>` element is a child of `<gcds-ext-map>` and is used to define 
a simple text string that is not visually rendered (at this time). 
The caption should be read by screen readers when the `<gcds-ext-map>` is focused, 
as it generates the `<gcds-ext-map aria-label="...">` value, if no aria-label 
has been specified by the HTML author. `<map-caption>` may be the first or last 
element child of `<gcds-ext-map>`.

## Captions in different languages

A map may have several `<map-caption>`s in different languages, marked by
their `lang` attribute. The one in the language that best suits the map's
names the map (the map's language is that of its interface: `lang="fr"` or
`lang="en"` on the map or an ancestor, else the browser's), chosen as a
layer's `<map-title>` is: the same language tag or its prefix, else another
tag of the same language, else a caption in no language, else English, else
the first.

A `<map-caption>` without `lang` has the language of its nearest ancestor
with one, as in HTML: the `<gcds-ext-map>`'s or the page's. So give _every_
caption its own `lang` when the page's language might not be the default
caption's:

```html
<gcds-ext-map lang="fr" ...>
  <map-caption lang="en">Canada's provincial and territorial capitals</map-caption>
  <map-caption lang="fr">Les capitales provinciales et territoriales du Canada</map-caption>
  ...
</gcds-ext-map>
``` 
