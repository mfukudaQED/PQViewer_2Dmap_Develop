# PQViewer 2Dmap

**Develop preview · v0.4.0-dev.1**

**Independent scientific colormaps, contours and publication figures**

[日本語](README.ja.md) · [Features](#features) · [Quick start](#quick-start) · [License](#license)

A local-data, browser-based scientific plotting application in the PQViewer family. Create scalar maps, contours and vector/tensor overlays, arrange multiple panels, and export PNG or hybrid PDF without a server-side computation service.

![M2 preview: independent scalar, vector and tensor panels](docs/images/m2-preview.png)

*Earlier M2 preview generated from synthetic scientific grids.*

## Features

| Data & scientific plot | Figure editing | Output |
| --- | --- | --- |
| CSV, TSV, DAT, TXT, matrix, Field2D JSON | 3DXR-style Control Panel with Quick Access | PNG |
| Heatmap, contours, overlay | Multiple plots, shared axes and color range | Hybrid PDF |
| Vector arrows, symmetric tensor axes/ellipses | Per-plot settings, MathJax labels, text boxes, marks | Numerical CSV |
| Nine palettes, masks, log/linear scales | Right/bottom panel or separate Control window | Config JSON |

## Quick start

Serve the directory locally (ES modules require HTTP):

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000/. The Demo menu offers scalar, contour, vector, tensor and multiplot examples. Load your own file by drag-and-drop or Open. Add, duplicate, delete or select plots in Plot Manager. Use Control Panel to open the inspector; Ctrl/Cmd-click its button to detach it. Quick Access shows your plugin shortcuts; Customize allows reordering and adding or removing shortcuts. The left navigation rail opens individual plugins. Basic, Advanced and Expert change control visibility only. The magnifier opens function search across all detail levels.

Develop Pages: in the Develop repository, select Settings → Pages → GitHub Actions and run the Deploy PQViewer 2Dmap Develop workflow from main. The intended Develop URL is https://mfukudaqed.github.io/PQViewer_2Dmap_Develop/. The [stable viewer](https://mfukudaqed.github.io/PQViewer_2Dmap/) remains separate.

### Data format

Scalar XYZ example:

```text
# x y value
0 0 0
1 0 1
0 1 -1
1 1 2
```

Use Data → Input format to select:

- **Auto / XYZ table**: x, y, value; the value column is selectable.
- **Matrix**: rectangular numeric array, explicit origin and increments, first row at y index zero.
- **XYZ vector**: x, y, vx, vy. Scalar map is the Euclidean magnitude.
- **XYZ tensor**: x, y, Txx, Txy, Tyy (symmetric 2D tensor). Scalar map is the Frobenius magnitude; glyphs show principal directions and relative eigenvalue magnitudes.
- **Field2D JSON**: explicit node basis and unit metadata, optional projected glyph/atom overlays.

Regular coordinate spacing is required for tables. Missing values and missing positions are masked; zero remains a valid value. Arbitrary scattered-point interpolation is not yet implemented. Numerical CSV exports the plotted scalar field, not the original vector/tensor component table.

### Editing and exporting

Set the active plot, palette, color range, contours, axes, colorbar, glyphs and text boxes. Shared axes use the union of grid extents, with free aspect and pan/zoom disabled while sharing. Shared colors require the same quantity, unit and normalization; the first plot palette and combined value range are used. Config files preserve settings, marks and annotations for the currently loaded plot arrangement, not the numerical datasets.

Revision 03 adds independent X/Y label and tick controls, major/minor tick spacing, inward/outward/both directions, top/right ticks, mixed TeX and text, Math Scale, independent map/glyph colorbar formatting and geometry, title/panel label controls, and draggable text boxes with rotation and scaling. Text-box handles are excluded from PNG/PDF. New figures use inward ticks; old configs retain their legacy defaults where possible.

Revision 04–05 adds explicit figure and panel geometry, coordinate grids/zero lines, themes, axis-specific and rectangle zoom, crosshair, shortcuts/Guide, multiple in-session datasets, a restricted mathematical expression parser for scalar field generation and transformations, a limited command box, style presets, and dataset playback with numbered PNG downloads. Revision 06 adds independent logarithmic X/Y coordinates (base > 1), positive-domain bounds, inverse sampling on the original grid, adaptive contour projection and Jacobian-projected glyph directions. This is independent of logarithmic color normalization. Physical values and masks are unchanged. Log axes use Free aspect; the original Equal preference is restored in linear mode. The `\\AA` label is supported in TeX. Config files do not embed data; transformed fields keep masks and require explicit output quantity/unit.

Revision 07 makes the map colorbar label vertical (like the Y label), adds horizontal and vertical offset sliders (±40 px relative to the automatic layout) and independent Glyph Colorbar side selection. Revision 07 initially matched both colorbar sizes to the X-label; map ticks default to inward. Explicit older Config settings are retained; older shared side settings are inherited by the glyph bar. Demo panels use complete square synthetic grids. Standalone Å/Å and TeX angstrom units use the adjacent text font without an extra gap after the opening parenthesis; embedded math expressions retain MathJax. Narrow panels may need more figure width when both colorbars or large fonts are enabled.

Revision 08 keeps the Control Panel header, detail level and expanded search fixed within its scroll area (right, bottom, detached and touch layouts). Main colorbar labels rotate −90° on the left and +90° on the right. Both colorbars now default to the axis tick size (18 px), with independent label/tick sizes. Contours support all nine PQViewer Line line styles, a preview menu and independent width/dash/gap/dot settings. Connected segments at the same contour level are drawn as continuous paths in the viewer, PNG and vector PDF; older Config/Style dash patterns are preserved when the new length fields are absent.

**PDF** embeds raster map/colorbars, vector contours, glyph geometry, axes and text; MathJax labels are vector outlines. Physical page width and raster dimensions are configurable. Ordinary PDF text uses standard PDF fonts; arbitrary Unicode labels and font embedding are not yet guaranteed. SVG file export is intentionally not provided.

## Current status

v0.4.0-dev.1: a redesigned shared UI for the independent viewer, retaining up to eight plots, vector/tensor overlays, multi-panel PNG and hybrid PDF. The previous stable v0.3.0 was tested in Chromium and touch emulation. This Develop UI passed DOM and numerical regression tests; real-browser interaction and physical-device testing remain pending. See [release notes](RELEASE_NOTES.md). Live Slice requires the paired 3DXR release; direct standalone Cube/FieldCube loading and reverse selection synchronization are not supported.

## License

Application code: MPL-2.0. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md). Locally bundled fonts, MathJax, palettes and PDF libraries retain their respective notices.

## Live Slice and vector/tensor maps

In standalone 2Dmap, choose the map component independently of glyph settings; choose magnitude-scaled or fixed vector lengths and magnitude-based or fixed colors. In the stable pairing with 3DXR plugin-preview-v2-09, use Slice → Show alongside 3D or Open linked 2D plot. The same-origin viewer forwards only the sampled plane in memory, without Field2D JSON. Changes to the plane refresh the plot while preserving its appearance. PNG/PDF/CSV export becomes available when the full-resolution result arrives. Direct Cube/FieldCube loading is performed in 3DXR, not standalone 2Dmap. Physical mobile devices and XR remain unverified for this integration.

The Develop preview retains the stable Live Slice protocol and parent path validation. Connecting the independent Develop applications is a separate integration check.

## AI integration (MCP client)

Download the [standalone Pages MCP client ZIP](https://mfukudaqed.github.io/PQViewer_3DXR_Develop/downloads/pqviewer-pages-mcp-client.zip) after this Develop release is deployed. No Viewer repository clone is required. Configure your MCP stdio client using the included README; the client loads the two public Develop sites in an isolated browser and keeps user inputs and exports in the client-selected directories. See the [Japanese guide](https://mfukudaqed.github.io/PQViewer_3DXR_Develop/docs/guides/mcp-pages-client.ja.md).
