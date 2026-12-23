---
name: map-layer-markup
metadata:
  package: "@gcds-extensions/map"
description: Tells you how to correctly create and edit the markup for a <map-layer> element. Use it when generating MapML output markup in an HTML page.
---

Maps have one or more layers. Map layers are implemented by the `<map-layer>` custom element.  
All `<gcds-ext-map>` content is contained by one or more `<map-layer>` elements, either inline or by remote fetch representing the layer's content.

```html
<map-layer label="My Layer" checked>
  ...layer content goes here...
</map-layer>
```

`<map-layer>` is not a 'void' element - it must be closed with a `</map-layer>` tag.

Map content can either be inline, as shown above - between the beginning `<map-layer>` and ending `</map-layer>` tags -
or fetched, from the `<map-layer src="..."></map-layer>` source attribute URL:

```html
<map-layer label="My Layer" src="https://example.org/mapml/mylayer" checked></map-layer>
```


This documentation uses the convention of inline content mostly.  Fetched map content
follows similar semantics, except it is parsed with the browser's XML parser and
so must follow both MapML document conventions as well as
[XML syntax rules](https://developer.mozilla.org/en-US/docs/Web/XML/XML_introduction).

## Attributes

### `src`

Contains the path to a MapML document.

---

### `srclang` and `lang`: layers in different languages

A layer may exist in several languages, e.g. a road map in English and in
French. Give each of them its language, and the viewer uses only those in the
language that best suits the map's (the map's language is that of the viewer's
UI: `lang="fr"` or `lang="en"` on the viewer or an ancestor, else the
browser's):

- a layer with `src` gives the language of its document with `srclang`, as
  `<track srclang>` does (a BCP 47 language tag);
- an inline layer (no `src`) gives its content's language with its own `lang`
  (one it inherits doesn't count).

```html
<gcds-ext-map projection="OSMTILE" lat="45" lon="-75" zoom="5" controls>
  <map-layer src="https://example.org/mapml/en/roads" srclang="en" checked></map-layer>
  <map-layer src="https://example.org/mapml/fr/roads" srclang="fr" checked></map-layer>
  <map-layer lang="en" checked>
    <map-title>Lakes</map-title>
    ...English content...
  </map-layer>
  <map-layer lang="fr" checked>
    <map-title>Lacs</map-title>
    ...French content...
  </map-layer>
  <map-layer checked>
    <map-title lang="en">Parks</map-title>
    ...content in one language only, used whatever the map's...
  </map-layer>
</gcds-ext-map>
```

Of all the languages the viewer's layers give, one is chosen, as for
`<map-title>`s and `<map-link hreflang>`: the map's language tag or its prefix
(`fr` for `fr-CA`), else another tag of the same language, else `x-default`,
else English, else the first. The layers in other languages are left out: not
fetched, not drawn and not in the layer control, whatever their `checked`,
`media` or `src`. The choice is made as a layer connects, against the viewer's
layers then, and kept: changing the map's language later doesn't choose again.

Give `srclang`, or `lang` on an inline `<map-layer>`, **only to a layer that
has alternatives in other languages**. A layer without them (or with
`srclang=""` or `lang=""`) is always used. A layer that exists in one language
only, with `lang="en"` on its `<map-layer>`, would be left out of a French map
whenever another layer is in French. Mark such a layer's language on its
content instead (`<map-title lang="en">`, `<map-feature lang="en">`, ...), so
that it is still read in its own language; a fetched document marks it with
`<mapml- lang>`.

A fetched document that doesn't list itself among its
`<map-link rel="alternate" hreflang>`s is taken to be in its layer's `srclang`,
which decides whether one of those alternates suits the map better.

---

### `checked`

The `<map-layer checked>` attribute and property is boolean. When present,
the checked property value is taken to be 'true'; when not present, the property
value is 'false'.  Beware that it is the _presence_ of the attribute that makes it
true, not the value of the attribute. For example, the attribute `checked="false"`
actually turns out to be checked,
[as described by MDN Web docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes#boolean_attributes).

---

### `hidden`

The `<map-layer hidden>` attribute and property is boolean. When present,
the layer is hidden in the layer control.

---

### `label`

The `label` attribute is used by inline content as the displayed text label of the
layer in the layer control.  In fetched content, the `label` attribute is ignored,
and the fetched `<map-title>` element is used.

---

### `media`

The `media` attribute is used to express map media conditions under which the layer 
content should be used (if inline content is present), or loaded from the `src` URL, 
if that attribute is present.  Map media conditions evaluate to `true` or `false`. 
A layer for which the map media condition evaluates to `false` is by default hidden. 
A layer for which the map media condition evaluates to `true` is added to the map 
according to its `checked` attribute, and is added to the layer control according
to its `hidden` attribute.

Map media queries can include map properties as documented in the [matchMedia](../../api/gcds-ext-map-api#matchmedia) API.

---

### `opacity`

The `opacity` attribute is used to set the initial opacity of the `<map-layer>` element.
Valid `opacity` values range from from "0.0" to "1.0" and are reflected in the layer control
opacity input slider control. When the `opacity` attribute is not present, the opacity is set to "1.0" by default.

---

## Examples

### Layer Opacity

The following example sets the initial `opacity` for a `<map-layer>`. 

```html
<gcds-ext-map projection="CBMTILE" zoom="2" lat="45" lon="-90" controls>
      <map-layer opacity = "0.5" label="CBMT" src="node_modules/@gcds-extensions/map/dist/gcds-ext-map/assets/mapml/en/cbmtile/cbmt" checked></map-layer>
</gcds-ext-map>
```

