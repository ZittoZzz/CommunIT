# Philippine map geometry

Prepared November 28, 2026 (Asia/Manila) for the separate CommunIT map-hero preview.

`frontend/src/ph-map-geometry.ts` is a local, land-only SVG representation derived from **Natural Earth 1:10m Admin 0 – Countries**, layer version **5.1.1**, as distributed in the upstream **v5.1.2** repository release. The selected feature has `ADM0_A3: PHL`, `ISO_A3: PHL`, and `NE_ID: 1159321169`. No map tiles, geocoding API, runtime dependency, political boundary lines or maritime claims are included.

- [Dataset description and version](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/)
- [Versioned source GeoJSON](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_admin_0_countries.geojson)
- [Download the source](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson)
- [Natural Earth public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

Natural Earth permits modification and redistribution, including commercial use, without permission or required attribution. Optional credit: **Made with Natural Earth.** The country layer uses Natural Earth's de facto geographic representation. This decorative land silhouette does not describe territorial waters, exclusive economic zones, disputed claims or legal boundaries.

## Conversion and projection

The upstream GeoJSON SHA-256 is `239eec57ac17f100a11e2536cffc56752c318b50ae765b0918ff7aab4ce8f255`. Select the single `PHL` feature; project its longitude/latitude positions; simplify each closed exterior ring using Douglas–Peucker at **0.18 SVG unit** tolerance; round output positions to two decimal places. Split each closed ring at its farthest vertex from its first point before simplifying the two arcs. Retain original coordinates if simplification would leave fewer than three distinct vertices or introduce a crossing. All **97** source island polygons are retained: **7,406** source positions become **3,090** positions, including closing positions. The TypeScript asset is approximately **43 KB** before compression.

The source extent is **116.954926–126.617686° E**, **4.655707–21.122382° N**. The frame extends north to 21.5° to retain the northern Batanes islets; no source islands were clipped. At this small display scale, the smallest islands can be subpixel features. Natural Earth's generalized source is not a complete inventory of every Philippine island, and the asset is not intended for navigation or exact venue placement.

The shared equirectangular projection uses the standard parallel **12° N**, longitude bounds **116–127° E**, latitude bounds **4–21.5° N**, and SVG `viewBox="0 0 360 500"`. Vertical padding is 18 units; horizontal padding centers the map. With `s = (500 − 36) / (21.5 − 4)` and `c = cos(12°)`:

```text
x = (360 − 11 × c × s) / 2 + (longitude − 116) × c × s
y = 18 + (21.5 − latitude) × s
```

Exports are `PH_MAP_VIEW_BOX`, `PH_MAP_BOUNDS`, `PH_MAP_PATHS` (one closed path per island polygon), and `projectPhCoordinate(longitude, latitude)`, returning `{ x, y }`. The helper applies the identical projection and does not clamp or validate coordinates. Callers must supply supported coordinates and must not treat an event's approximate area anchor as its venue.

## Optional area anchors

Approximate city label positions were read from Natural Earth's [v5.1.2 populated-places-simple source](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_populated_places_simple.geojson), which has the same public-domain terms. That source's SHA-256 is `fd3fa867a320cbd5c5b6bb5bc550afeec2939fb2cef688e508007282a55ac42f`. These positions are city reference points, **not event locations**, and do not establish an event's region. The preview may select an area only from supported saved location/region fields and must describe broad area spotlights accordingly.

| City reference | Longitude | Latitude |
| --- | ---: | ---: |
| Manila | 120.980271 | 14.606105 |
| Batangas | 121.021698 | 13.781677 |
| Cebu | 123.898129 | 10.321922 |
| Iloilo | 122.545016 | 10.705043 |
| Davao | 125.628050 | 7.111963 |
| Butuan | 125.543593 | 8.949543 |
| Cagayan de Oro | 124.685299 | 8.450840 |

The source's administrative labels can be historical; only its point coordinates are used here. Current region membership and attendee location facts must come from the saved event evidence, never from this lookup.
