import fs from "node:fs";

// Land outlines (Natural Earth 1:110m via the world-atlas package, public domain), inlined because Deneb blocks external URLs.
const land = JSON.parse(fs.readFileSync("node_modules/world-atlas/land-110m.json", "utf8"));

const FONT = "Segoe UI, sans-serif";

const spec = {
  $schema: "https://vega.github.io/schema/vega/v5.json",
  description:
    "Interactive globe. Drag the globe to turn it, scroll the mouse wheel or double-click to zoom in, use the arrow keys to rotate, plus and minus to zoom, and 0 to reset. Each marker is one point from the data. Marker area shows the Size field and marker shape and colour show the Category field.",
  background: "transparent",
  autosize: { type: "fit", contains: "padding" },
  padding: 4,
  config: { text: { font: FONT } },

  signals: [
    // ---- Settings you may want to change (these are plain values, edit them in the Deneb editor) ----
    { name: "startLon", value: 0 },
    { name: "startLat", value: 20 },
    { name: "sizeCap", value: 50 },
    { name: "sizeNote", value: "Marker area: Size field (capped at 50)" },
    { name: "colOcean", value: "#1F0C5E" },
    { name: "colGraticule", value: "#3B2A80" },
    { name: "colLand", value: "#FFF6E8" },
    { name: "colText", value: "#111111" },
    { name: "colButton", value: "#1F0C5E" },
    { name: "colButtonText", value: "#FFFFFF" },
    { name: "colButtonEdge", value: "#FFF6E8" },
    { name: "palette", value: ["#0A8E98", "#A67C00", "#5A3DAA", "#883955"] },
    { name: "shapes", value: ["circle", "diamond", "square", "triangle-up"] },

    // ---- Layout and interaction (no need to edit) ----
    { name: "topBand", update: "48" },
    { name: "bottomBand", update: "64" },
    { name: "globeH", update: "max(60, height - topBand - bottomBand)" },
    { name: "baseScale", update: "max(40, min(width, globeH) / 2 * 0.92)" },
    { name: "zoom", value: 1,
      on: [
        { events: { markname: "btn", type: "click" }, update: "clamp(datum.id === 'zin' ? zoom * 1.5 : zoom / 1.5, 1, 12)" },
        { events: { type: "wheel", consume: true }, update: "clamp(zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2), 1, 12)" },
        { events: { type: "dblclick", consume: true }, update: "clamp(zoom * (event.shiftKey ? 1 / 1.6 : 1.6), 1, 12)" },
        { events: { source: "window", type: "keydown", filter: "event.key === '+' || event.key === '='" }, update: "clamp(zoom * 1.5, 1, 12)" },
        { events: { source: "window", type: "keydown", filter: "event.key === '-'" }, update: "clamp(zoom / 1.5, 1, 12)" },
        { events: { source: "window", type: "keydown", filter: "event.key === '0'" }, update: "1" },
      ] },
    { name: "scaleNow", update: "baseScale * zoom" },
    { name: "step", update: "clamp(15 / zoom, 3, 20)" },

    { name: "angles", value: [0, 0], on: [{ events: "pointerdown", update: "[rotate0, rotate1]" }] },
    { name: "cur", value: null, on: [
        { events: "pointerdown", update: "xy()" },
        { events: { source: "window", type: "pointerup" }, update: "null" },
    ] },
    { name: "delta", value: [0, 0], on: [
        { events: [{ source: "window", type: "pointermove", consume: true, between: [{ type: "pointerdown" }, { source: "window", type: "pointerup" }] }],
          update: "cur ? [x() - cur[0], y() - cur[1]] : [0, 0]" },
    ] },
    { name: "dragRate", update: "0.3 / zoom" },

    { name: "rotate0", init: "-startLon", on: [
        { events: { signal: "delta" }, update: "angles[0] + delta[0] * dragRate" },
        { events: { source: "window", type: "keydown", filter: "event.key === 'ArrowLeft'", consume: true }, update: "rotate0 + 15 / zoom" },
        { events: { source: "window", type: "keydown", filter: "event.key === 'ArrowRight'", consume: true }, update: "rotate0 - 15 / zoom" },
        { events: { source: "window", type: "keydown", filter: "event.key === '0'" }, update: "-startLon" },
    ] },
    { name: "rotate1", init: "-startLat", on: [
        { events: { signal: "delta" }, update: "clamp(angles[1] - delta[1] * dragRate, -85, 85)" },
        { events: { source: "window", type: "keydown", filter: "event.key === 'ArrowUp'", consume: true }, update: "clamp(rotate1 - 15 / zoom, -85, 85)" },
        { events: { source: "window", type: "keydown", filter: "event.key === 'ArrowDown'", consume: true }, update: "clamp(rotate1 + 15 / zoom, -85, 85)" },
        { events: { source: "window", type: "keydown", filter: "event.key === '0'" }, update: "-startLat" },
    ] },
  ],

  projections: [
    { name: "globe", type: "orthographic",
      scale: { signal: "scaleNow" },
      rotate: [{ signal: "rotate0" }, { signal: "rotate1" }, 0],
      translate: [{ signal: "width / 2" }, { signal: "globeH / 2" }],
      clipAngle: 90 },
  ],

  data: [
    // Deneb supplies the report fields as "dataset". Required fields: Longitude and Latitude. Optional fields: Size (number), Category (text), Label (text). Rename your own fields to these names in Deneb.
    { name: "dataset" },
    { name: "sphere", values: [{ type: "Sphere" }] },
    { name: "graticule", transform: [{ type: "graticule", step: [15, 15] }] },
    { name: "land", values: land, format: { type: "topojson", feature: "land" } },
    { name: "visible", source: "dataset", transform: [
        { type: "filter", expr: "isValid(datum.Longitude) && isValid(datum.Latitude)" },
        { type: "formula", as: "facing",
          expr: "sin(-rotate1 * PI / 180) * sin(datum.Latitude * PI / 180) + cos(-rotate1 * PI / 180) * cos(datum.Latitude * PI / 180) * cos((datum.Longitude + rotate0) * PI / 180)" },
        { type: "filter", expr: "datum.facing > 0.02" },
        { type: "collect", sort: { field: "Size", order: "descending" } },
        { type: "geopoint", projection: "globe", fields: ["Longitude", "Latitude"], as: ["px", "py"] },
    ] },
    // One legend entry per Category value, laid out in one row with an estimate of each label width (about 10px per character at size 20).
    { name: "legend", source: "dataset", transform: [
        { type: "filter", expr: "isValid(datum.Category)" },
        { type: "aggregate", groupby: ["Category"] },
        { type: "formula", as: "len", expr: "length(datum.Category) * 10 + 64" },
        { type: "window", sort: { field: "Category" }, ops: ["sum"], fields: ["len"], as: ["cum"], frame: [null, 0] },
        { type: "formula", as: "sx", expr: "13 + datum.cum - datum.len" },
        { type: "formula", as: "tx", expr: "datum.sx + 24" },
    ] },
    { name: "buttons", values: [{ id: "zin", label: "Zoom in", i: 0 }, { id: "zout", label: "Zoom out", i: 1 }] },
  ],

  scales: [
    { name: "size", type: "linear", domain: [1, { signal: "sizeCap" }], range: [60, 360], clamp: true, zero: false },
    { name: "method", type: "ordinal", domain: { data: "dataset", field: "Category", sort: true }, range: { signal: "palette" } },
    { name: "shape", type: "ordinal", domain: { data: "dataset", field: "Category", sort: true }, range: { signal: "shapes" } },
  ],

  marks: [
    { type: "shape", from: { data: "sphere" }, aria: false,
      encode: { update: { fill: { signal: "colOcean" }, stroke: { signal: "colOcean" }, strokeWidth: { value: 2 } } },
      transform: [{ type: "geoshape", projection: "globe" }] },
    { type: "shape", from: { data: "graticule" }, aria: false,
      encode: { update: { fill: { value: null }, stroke: { signal: "colGraticule" }, strokeWidth: { value: 1 } } },
      transform: [{ type: "geoshape", projection: "globe" }] },
    { type: "shape", from: { data: "land" }, aria: false,
      encode: { update: { fill: { signal: "colLand" }, stroke: { signal: "colLand" }, strokeWidth: { value: 0.5 } } },
      transform: [{ type: "geoshape", projection: "globe" }] },

    // White halo under each marker: gives the marker strong contrast on the dark ocean, while the dark outline does the same on the light land.
    { type: "symbol", name: "halo", from: { data: "visible" }, aria: false,
      encode: { update: {
        x: { field: "px" }, y: { field: "py" },
        shape: { signal: "isValid(datum.Category) ? scale('shape', datum.Category) : 'circle'" },
        size: { signal: "scale('size', datum.Size || 1) + 70" },
        fill: { value: "#FFFFFF" }, fillOpacity: { value: 1 }, stroke: { signal: "colOcean" }, strokeWidth: { value: 1.5 },
      } } },

    { type: "symbol", name: "points", from: { data: "visible" }, aria: false,
      encode: { update: {
        x: { field: "px" }, y: { field: "py" },
        shape: { signal: "isValid(datum.Category) ? scale('shape', datum.Category) : 'circle'" },
        size: { signal: "scale('size', datum.Size || 1)" },
        fill: { signal: "isValid(datum.Category) ? scale('method', datum.Category) : palette[0]" },
        fillOpacity: { value: 1 },
        stroke: { value: "#FFFFFF" }, strokeWidth: { value: 1.5 },
        tooltip: { signal: "{'Label': datum.Label || '-', 'Category': datum.Category || '-', 'Size': datum.Size || '-'}" },
      } } },

    // Legend, top left, no box.
    { type: "symbol", from: { data: "legend" }, aria: false,
      encode: { update: {
        x: { field: "sx" }, y: { value: 14 },
        shape: { scale: "shape", field: "Category" }, size: { value: 220 },
        fill: { scale: "method", field: "Category" }, stroke: { value: "#FFFFFF" }, strokeWidth: { value: 1.5 },
      } } },
    { type: "text", from: { data: "legend" }, aria: false,
      encode: { update: {
        x: { field: "tx" }, y: { value: 14 }, baseline: { value: "middle" },
        text: { field: "Category" }, fontSize: { value: 20 }, fill: { signal: "colText" },
      } } },

    // Zoom buttons, bottom right: visible rectangle, then label, then a transparent rectangle on top that receives the clicks.
    { type: "rect", from: { data: "buttons" }, aria: false,
      encode: { update: {
        x: { signal: "width - 100" }, y: { signal: "height - 58 + datum.i * 30" }, width: { value: 96 }, height: { value: 26 },
        fill: { signal: "colButton" }, stroke: { signal: "colButtonEdge" }, strokeWidth: { value: 1 }, cornerRadius: { value: 6 },
      } } },
    { type: "text", from: { data: "buttons" }, aria: false,
      encode: { update: {
        x: { signal: "width - 100 + 48" }, y: { signal: "height - 58 + datum.i * 30 + 14" },
        align: { value: "center" }, baseline: { value: "middle" },
        text: { field: "label" }, fontSize: { value: 18 }, fontWeight: { value: "bold" }, fill: { signal: "colButtonText" },
      } } },
    { type: "rect", name: "btn", from: { data: "buttons" }, aria: true,
      encode: { update: {
        x: { signal: "width - 100" }, y: { signal: "height - 58 + datum.i * 30" }, width: { value: 96 }, height: { value: 26 },
        fill: { value: "#FFFFFF" }, fillOpacity: { value: 0.01 }, cursor: { value: "pointer" },
        description: { signal: "'Button: ' + datum.label" },
      } } },

    // Footnote, bottom left, no box.
    { type: "text", aria: false,
      encode: { update: {
        x: { value: 4 }, y: { signal: "height - 40" }, baseline: { value: "middle" },
        text: { signal: "sizeNote" }, fontSize: { value: 18 }, fill: { signal: "colText" },
      } } },
    { type: "text", aria: false,
      encode: { update: {
        x: { value: 4 }, y: { signal: "height - 14" }, baseline: { value: "middle" },
        text: { signal: "'Showing ' + length(data('visible')) + ' of ' + length(data('dataset')) + ' points facing you'" }, fontSize: { value: 18 }, fontWeight: { value: "bold" }, fill: { signal: "colText" },
      } } },
  ],
};

// Keep the globe inside its own area so zooming never changes the size of the whole visual (autosize fit reacts to overflowing marks).
const globeMarks = spec.marks.slice(0, 5).map((m) => ({ ...m, clip: true }));
spec.marks = [
  { type: "group", name: "globeArea", aria: false,
    encode: { update: { x: { value: 0 }, y: { signal: "topBand" }, width: { signal: "width" }, height: { signal: "globeH" } } },
    marks: globeMarks },
  ...spec.marks.slice(5),
];

// Write the spec with the land outlines kept on one compact line so the file stays readable.
const _landStr = JSON.stringify(land);
const _tmp = JSON.parse(JSON.stringify(spec));
_tmp.data.find((d) => d.name === "land").values = "__LAND__";
fs.writeFileSync("../globe-spec.vega.json", JSON.stringify(_tmp, null, 2).replace('"__LAND__"', _landStr) + "\n");
console.log("wrote ../globe-spec.vega.json");
