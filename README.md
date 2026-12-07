# Deneb interactive globe

[![License: MIT](https://img.shields.io/badge/License-MIT-1F0C5E.svg)](LICENSE)
![Power BI](https://img.shields.io/badge/Power%20BI-Deneb%20visual-0A8E98)
![Vega](https://img.shields.io/badge/Vega-v5-1F0C5E)

A reusable, zoomable interactive globe for Power BI, built with [Deneb](https://deneb-viz.github.io/) (Vega). No Azure Maps, no custom visual to install, and no external map files: the land outlines are inside the spec.

![Interactive globe preview](examples/interactive-globe.gif)

[Watch the full video](examples/interactive-globe.mp4) of the globe being turned with the arrow buttons and zoomed with the **Zoom in** and **Zoom out** buttons in a Power BI report.

## What it does

- Plots any points from latitude and longitude on a globe you can turn and zoom.
- Marker area shows a number (Size), and marker shape and colour show a group (Category), so colour never carries the meaning alone.
- Hides points on the far side of the globe and counts how many are facing you.
- Drag to turn it, or click the four on-screen arrow buttons, so nothing depends on dragging. Zoom with the **Zoom in** and **Zoom out** buttons (bottom right), the mouse wheel or double-click.
- All text is 18 or larger, the legend sits top left, and the colours are easy to change in one place.

## Quick start

1. Add a **Deneb** visual to your report and choose **Vega** (not Vega-Lite), then **Create** and an empty template.
2. Drag your fields into the Deneb **Values** well. Add a unique field per row (for example an ID or the Label) so Power BI does not group your points. Set Latitude and Longitude to **Don't summarize**.
3. Rename the fields in Deneb to the names below.
4. Open the spec editor, delete what is there, paste in the contents of [`globe-spec.vega.json`](globe-spec.vega.json) and apply.

## Fields

| Field name | Required | Type | Used for |
| --- | --- | --- | --- |
| `Longitude` | Yes | Number, decimal degrees | Position |
| `Latitude` | Yes | Number, decimal degrees | Position |
| `Size` | No | Number | Marker area. Values above `sizeCap` are drawn at the largest size. |
| `Category` | No | Text | Marker shape and colour, and the legend. Up to four categories keep a distinct shape and colour, and further categories reuse them. |
| `Label` | No | Text | Tooltip |

With only `Longitude` and `Latitude` you get plain circles and no legend.

## Settings

The settings are plain values at the top of the `signals` list in the spec. Change them in the Deneb editor.

| Setting | Default | What it does |
| --- | --- | --- |
| `startLon`, `startLat` | `0`, `20` | The point the globe faces when it opens, and when you press `0` |
| `sizeCap` | `50` | The `Size` value drawn as the largest marker |
| `sizeNote` | `Marker area: Size field (capped at 50)` | The footnote text. Change it to describe your own Size field, and keep it in step with `sizeCap`. |
| `colOcean`, `colGraticule`, `colLand` | navy, lighter navy, cream | Globe colours |
| `colText` | `#111111` | Legend and footnote text |
| `colButton`, `colButtonText`, `colButtonEdge` | navy, white, cream | Zoom buttons |
| `palette` | teal, gold, purple, wine | Fill colour for each category |
| `shapes` | circle, diamond, square, triangle-up | Marker shape for each category |

Check any colours you change against your own background. Each marker has a white halo and a dark outline so it stays visible on both the ocean and the land.

## Controls

| Action | How |
| --- | --- |
| Rotate | Drag, or click the four arrow buttons (bottom right) |
| Zoom in | Scroll up, double-click, or click the Zoom in button |
| Zoom out | Scroll down, shift and double-click, or click the Zoom out button |

The buttons give a click alternative to dragging (WCAG 2.2 criterion 2.5.7, Dragging Movements). They are not keyboard accessible: Deneb draws them inside the visual, where Power BI does not let you Tab to them. For keyboard users, pair the globe with a native Power BI control, such as a slicer on the same data.

## Try it with sample data

[`examples/sample-points.csv`](examples/sample-points.csv) has 22 large cities with the five field names above. The coordinates and sizes are approximate and only meant for trying the visual. Import it into Power BI and follow the quick start. The preview below shows the result.

![Sample data on the globe](examples/preview.png)

## Limits

- Keyboard access is not supported inside Deneb. Arrow-key, plus, minus and 0 handlers are in the spec, but they did not respond in Power BI.
- Deneb blocks external files, so the land outlines are stored inside the spec, which makes it about 74 KB. If your visual feels slow, open an issue.
- Points are drawn as markers and do not cross-filter other visuals.
- There are no country borders. The land is one 1:110m outline.
- The legend and the footnote are drawn by the spec, so they are not Power BI legends and have no formatting pane options.

## Credits

- Land outlines: [Natural Earth](https://www.naturalearthdata.com/) (public domain), packaged by [world-atlas](https://github.com/topojson/world-atlas).
- Built on [Vega](https://vega.github.io/vega/) and [Deneb](https://deneb-viz.github.io/).
- The video shows the globe in a report on the HUB Ocean dataset "PGS biota data - mammal and turtle observations", offshore Brazil.

## Licence

[MIT](LICENSE)
