import "@esri/calcite-components/main.css";
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-navigation";
import "@esri/calcite-components/components/calcite-navigation-logo";
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-feature-table";

import Graphic from "@arcgis/core/Graphic";
import Point from "@arcgis/core/geometry/Point";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";

import "./style.css";

/**
 * Every feature carries the same link three times, each with a different URI scheme:
 *
 * - WEB_LINK:    https://             -> rendered as hyperlink ("View")
 * - APP_LINK:    arcgis-survey123://  -> rendered as hyperlink ("Open in Survey123"), built-in allowlist
 * - CUSTOM_LINK: vis://, notes://, …  -> rendered as plain text, there is no way to allow the scheme
 */
const features = [
  {
    name: "VIS Smart Client",
    customLink: "vis://open?case=12345",
    x: 11.5755,
    y: 48.1374,
  },
  {
    name: "HCL Notes",
    customLink: "notes://server/database.nsf/view/document",
    x: 11.5568,
    y: 48.1403,
  },
  {
    name: "Custom desktop application",
    customLink: "myapp://record/42",
    x: 11.5916,
    y: 48.1326,
  },
];

const layer = new FeatureLayer({
  title: "Features with custom URI schemes",
  objectIdField: "OBJECTID",
  geometryType: "point",
  spatialReference: { wkid: 4326 },
  fields: [
    { name: "OBJECTID", alias: "OBJECTID", type: "oid" },
    { name: "NAME", alias: "Name", type: "string" },
    { name: "WEB_LINK", alias: "https://", type: "string" },
    { name: "APP_LINK", alias: "arcgis-survey123://", type: "string" },
    { name: "CUSTOM_LINK", alias: "Custom URI scheme", type: "string" },
  ],
  source: features.map(
    (feature, index) =>
      new Graphic({
        geometry: new Point({ x: feature.x, y: feature.y, spatialReference: { wkid: 4326 } }),
        attributes: {
          OBJECTID: index + 1,
          NAME: feature.name,
          WEB_LINK: "https://developers.arcgis.com/javascript/latest/",
          APP_LINK: "arcgis-survey123://?itemID=36ff9e8c13e042a58cfce4ad87f55d19",
          CUSTOM_LINK: feature.customLink,
        },
      }),
  ),
  renderer: {
    type: "simple",
    symbol: {
      type: "simple-marker",
      size: 14,
      color: [226, 119, 40],
      outline: { color: [255, 255, 255], width: 2 },
    },
  },
  popupTemplate: {
    title: "{NAME}",
    fieldInfos: [
      { fieldName: "WEB_LINK", label: "https://" },
      { fieldName: "APP_LINK", label: "arcgis-survey123://" },
      { fieldName: "CUSTOM_LINK", label: "Custom URI scheme" },
    ],
    content: [
      // 1. Fields content: values are turned into links by a hard-coded list of URI schemes.
      { type: "fields" },
      // 2. Text content: the HTML sanitizer removes the href of every <a> whose scheme is not allowlisted.
      {
        type: "text",
        text: `
          <ul>
            <li><a href="{WEB_LINK}" target="_blank">Text content link with https://</a></li>
            <li><a href="{APP_LINK}">Text content link with arcgis-survey123://</a></li>
            <li><a href="{CUSTOM_LINK}">Text content link with custom URI scheme</a></li>
          </ul>
        `,
      },
    ],
  },
});

const viewElement = document.querySelector("arcgis-map");
const tableElement = document.querySelector("arcgis-feature-table");

if (!viewElement || !tableElement) {
  throw new Error("Map or feature table element not found");
}

await viewElement.viewOnReady();

viewElement.map?.add(layer);

tableElement.referenceElement = viewElement;
tableElement.layer = layer;

await viewElement.whenLayerView(layer);

const { features: [firstFeature] } = await layer.queryFeatures({
  where: "OBJECTID = 1",
  outFields: ["*"],
  returnGeometry: true,
});

await viewElement.openPopup({
  features: [firstFeature],
  location: firstFeature.geometry as Point,
});
