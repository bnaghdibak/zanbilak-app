# Zanbilak canonical icon module — 0.70

The eight SVG masters in `source/` are exactly the user-supplied files. Their original 24×24 viewBox, 2-unit outline, round caps/joins, and all path geometry are unchanged. The shared `list`, `plan`, `buy`, `status`, `pay`, `history`, `base`, and `settings` asset names map to these masters. Each has a transparent 512×512 PNG in red #D32F2F, white #FFFFFF and gray #757575, all using the same alpha mask. Use the existing shared image-size and tile CSS tokens; never redraw or adjust a geometry per screen. Offline-compatible. `tools/icons.mjs` optionally regenerates the PNG family using only the supplied SVG masters. Other existing utility icons and the Zanbilak brand are unchanged.

| Asset | SVG master |
|---|---|
| list | clipboard-list.svg |
| plan | calendar-check.svg |
| buy | shopping-cart.svg |
| status | chart-no-axes-column.svg |
| pay | credit-card.svg |
| history | rotate-ccw-clock.svg |
| base | layers.svg |
| settings | settings.svg |
