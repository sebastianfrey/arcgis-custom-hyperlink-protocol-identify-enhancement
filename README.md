# Enhancement: support custom URI schemes (e.g. `vis://`) as hyperlinks in popups

This sample app shows that attribute values with a custom URI scheme, such as `vis://open?case=12345`,
are not rendered as hyperlinks in popups (Feature Info / Identify) or in the FeatureTable.
Only `http(s)://`, `tel:`, `mailto:` and a hard-coded list of Esri and partner app schemes
(e.g. `arcgis-survey123://`) become hyperlinks.

## Use case

Our customers store links to their own desktop applications in attribute fields. For example,
`vis://…` starts a document management client with parameters. In ArcGIS Pro this works
once the scheme has been added under **Options → Security → Supported URI schemes**.
The ArcGIS Maps SDK for JavaScript has no comparable option, so the same data is
shown as plain text in web apps.

## Current behavior

**Popup, fields content:** the `https://` and `arcgis-survey123://` values are rendered as links.
The value with the custom URI scheme is shown as plain text.

**Popup, text content:** an explicit `<a href="{CUSTOM_LINK}">` is rendered as `<a href="">`.
The HTML sanitizer drops the URL, so the link looks clickable but only reopens the app in a new tab.

![popup with a custom URI scheme rendered as plain text](./assets/popup.png)

**FeatureTable:** same as the fields content. The custom URI scheme is plain text.

![feature table with a custom URI scheme rendered as plain text](./assets/feature-table.png)

The full app:

![overview of the sample app](./assets/overview.jpg)

The Popup widget (`arcgis-map` with `popupComponentEnabled = false`) behaves the same way.

## Expected behavior

An app can allow additional URI schemes, similar to "Supported URI schemes" in ArcGIS Pro, for example:

```ts
import esriConfig from "@arcgis/core/config";

esriConfig.allowedUriSchemes = ["vis", "notes", "myapp"]; // name and location of the option are only a suggestion
```

Values with an allowed scheme are then

- rendered as hyperlinks in the fields content of popups (`arcgis-feature-fields` / `FeatureFields`)
  and in the FeatureTable, the same way as `http(s)://` and `arcgis-survey123://`, and
- not removed by the HTML sanitizer when used in `href` attributes, e.g. in text content.

## Why there is no workaround

Both lists are hard-coded and cannot be configured through public API:

| Where | What |
| --- | --- |
| `@arcgis/core/widgets/support/uriUtils.js` (`autoLink`) | Hard-coded scheme patterns for `FeatureFields` (Popup widget / Feature widget) and the FeatureTable columns |
| `@arcgis/map-components/dist/components/arcgis-feature-fields` | Own copy of the same hard-coded patterns for the Popup component |
| `@esri/arcgis-html-sanitizer` (`Sanitizer#allowedProtocols`) | The `href` of every link whose scheme is not on the list is replaced with an empty string |

The only alternative left is to replace the popup content with a `CustomContent` that re-implements
the fields content, or to post-process the rendered DOM. Both are fragile and break with SDK updates.

## Reproduction sample

The demo app is based on the ArcGIS Maps SDK for JavaScript **5.2.9** (`@arcgis/core`, `@arcgis/map-components`)
and uses a client-side FeatureLayer, so no services are required.

It can be accessed [here](https://sebastianfrey.github.io/arcgis-custom-hyperlink-protocol-identify-enhancement/).

Steps to reproduce:

1. Open the app. The popup of "VIS Smart Client" opens automatically.
2. Compare the three rows of the fields content: `https://` → "View", `arcgis-survey123://` → "Open in Survey123",
   custom URI scheme → plain text.
3. Inspect the last link of the text content: its `href` is empty.
4. Compare the "Custom URI scheme" column of the FeatureTable with the other link columns.

Run it locally:

```sh
npm install
npm run dev
```
