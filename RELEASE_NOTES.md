# PQViewer 2Dmap v0.4.0-dev.1

Development preview of the unified PQViewer interface. The stable v0.3.0 release is unchanged.

## Highlights

- Interactive Tutorial aligned with the shared UI, linked Slice and standalone modes; themed step cards, visible target highlighting and keyboard/touch navigation.

- Shared 3DXR-style welcome card, compact header, toolbar, plugin navigation, Quick Access and customizable browser-local shortcut order.
- Unified inspector design across all 15 panels, with All tabs, clearly separated sections and framed detail groups.
- Visible primary toggles, compact controls, unified typography and light/dark themes.
- Responsive header at larger UI font sizes and a 3DXR-style playback toolbar.
- Status panel with live message display; existing error reporting remains available.

## Compatibility

Existing scalar, contour, vector, tensor, atom overlays, plot management, axes, colorbars, annotations, expression tools, playback and PNG/PDF/CSV/config functionality are retained. Scientific data, units, masks and coordinate conventions are unchanged. The existing Live Slice receiver and protocol are retained; the independent Develop-to-Develop connection needs integration testing.

## Validation and limitations

15-panel DOM regression, simulated responsive width/font cases and all 11 numerical/live-protocol tests passed in the source candidate. Real-browser and physical-device UI tests, actual file import and PNG/PDF download remain release-preview checks. The prior M2 screenshot in the README is historical.

## Deployment

This repository is intended for Develop only. Set Pages source to GitHub Actions and run the Develop workflow from main after publishing. The Stable and Legacy repositories are separate.
