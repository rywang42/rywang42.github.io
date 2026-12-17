# Immersive gallery viewer

A depth-aware layer on top of the existing CSS `:target` lightbox. Thumbnails and
gallery listings are unchanged. When a lightbox opens on an image that has an
approved depth map, it opens in Immersive mode. On desktop, moving the pointer
over the image gives subtle depth parallax and, on WebGPU, refocusing
(near/far follows the pointer). When the pointer leaves, the image returns to
its original look. On phones and tablets the image follows the tilt of the
device instead.

One site-wide **Immersive view** switch, under the sidebar menu (under the
banner on phones), turns this on or off for every image. The choice is
remembered in `localStorage` (`immersive-viewer-mode`), and Space flips it
while a lightbox is open. Off shows the untouched `<img>`. The switch appears
only on gallery pages that have at least one immersive image.

Renderer: [`img-auto-parallax`](https://github.com/antfu/img-auto-parallax)
**0.3.3** (MIT), vendored as static ES modules. Visitors only ever get
precomputed depth maps: ONNX Runtime is replaced by a stub at bundle time, so
the model can never be downloaded in the browser.

## Files

| Path | Purpose |
|---|---|
| `_data/immersive.yml` | Master switch (`enabled`) and per-gallery profiles (real library attributes) |
| `_galleries/*.yml` → `immersive:` | Per-image opt-in: `enabled`, `depth`, `status`, optional `options`, `protect`, `profile` |
| `_layouts/gallery.html` | Adds `data-immersive-*` to approved lightbox images; loads CSS/JS when enabled |
| `assets/js/immersive-viewer.js` | Controller: site-wide switch, on-demand library load, overlay, gyro permission, Escape/focus/Tab/Space |
| `assets/css/immersive-viewer.css` | Overlay, protected patches, switch styling |
| `assets/js/vendor/img-auto-parallax/` | Built bundle (committed; GitHub Pages runs no npm) + licenses |
| `images/depth/**.depth.png` | Depth maps (8-bit grayscale, near = bright); `.depth.json` = provenance |
| `tools/immersive/depth_maps.py` | Offline map generation and corrections |
| `tools/immersive/depth-jobs.json` | Map jobs: source, output, size, corrections, review status |
| `tools/immersive/build.mjs` | Re-bundles the library (only needed to upgrade it) |

`tools/` is excluded from the Jekyll build.

## Coverage

Every image in the three galleries in the menu has a reviewed map: 72
watercolours, 56 photographs, 4 journal covers. (`covers` and `illustration`
are leftover theme demo galleries, not linked from the menu, and stay
static.) Status per image is in `depth-jobs.json` (`notes` explains each
decision) and in each `.depth.json` sidecar.

| Kind | Images | Treatment |
|---|---|---|
| Photographs | all 56 | `approved`: automatic estimate, reviewed (ordering plausible, no visible errors) |
| Watercolour held up / propped in front of a scene | 44 | `sheet`: paper found automatically and flattened, so the painted scene never bulges; the street, desk or wall behind keeps its real depth |
| Watercolour photographed flat, filling the frame | 2, 3, 4, 5, 6, 1, 33 | whole-image `plane` (the estimator read depth into the painted scenes) |
| Watercolour 19 (Magdalene Bridge) | 1 | hand-drawn `plane` polygon plus a `keep` for the thumb (the original pilot) |
| Desk scenes, bookmarks, origami, collages | 20 | `approved` automatic estimate (physical objects, plausible) |
| JPCA cover | 1 | `layers`: rigid molecule plane + receding nebula; text bands at focus + overlays |
| JCTC cover | 1 | inset painting: detrended estimate (molecules forward); frame/text `pin`ned at focus + overlays, so the painting moves behind the frame like a window |
| Cell Metabolism cover | 1 | automatic estimate (mouse near, clouds far); masthead and issue line `pin`ned at focus 0.5 + overlays |
| JACS 2026 artwork | 1 | `approved` automatic (no typography; molecules come forward) |

How the review was done: the generated `review/*.jpg` sheets (original | raw
estimate | final) were inspected in contact sheets, every flattened sheet
was checked for leaks into the desk or wall, and every image was opened in
the lightbox (one renderer at a time, all `ready`).

Why JPCA: the single ball-and-stick molecule separates cleanly from a dark,
smooth nebula, and all typography sits in two straight bands (masthead
0–27%, footer 91.5–100%). The molecule moves as one rigid plane, so its
geometry is never warped. The masthead and footer rows sit exactly at the
focus depth (no motion, `zoom: none`) and are also covered by original-pixel
overlays. Between them the nebula recedes smoothly (`recede`: 0.3 at both
band edges, 0.1 midway), so it drifts gently against the molecule without
ever shearing against the text. A light depth of field (`focus-blur: 0.2`,
WebGPU, desktop only) softens whichever plane the pointer is not over. The
automatic estimate was rejected: it put the masthead "A" and the footer near
and barely separated the molecule.

## Setup (once)

```bash
cd tools/immersive && npm ci          # pinned library + esbuild, and the bundled ONNX model
```

Python dependencies are pinned in the script header and installed by
[uv](https://docs.astral.sh/uv/) automatically.
If numpy fails to import with "incompatible architecture", uv's cached
environment was built under Rosetta (x86_64). Run `uv run --reinstall ...`
once from a native arm64 shell to rebuild it.

## Adding another image

1. **Add a job** to `depth-jobs.json` (`src` = the exact gallery image, `out`
   under `images/depth/...`, `status: "automatic"`).
2. **Generate maps and review sheets:**
   ```bash
   uv run tools/immersive/depth_maps.py --only <filename> --preview
   ```
   Open `tools/immersive/review/<name>.depth.jpg`. It shows original | raw
   estimate | final map. Brighter means nearer. The map keeps the photo's
   orientation (EXIF applied) and aspect ratio.
3. **Correct if needed:**
   - *Paintings held in front of a scene:* add `{"type": "sheet"}`. It takes
     the near region around the image centre (Otsu threshold on the
     estimate), fits a robust plane, drops pixels that are off that plane
     (a desk or wall touching the sheet, `tolerance`, default 0.06), refits
     and flattens the sheet. Fingers more than `keep_margin` (0.06) nearer
     than the paper keep their estimate. Options: `seed` [x, y] when the
     sheet is off-centre, `polygon` to bound it, `tolerance: null` /
     `keep_margin: null` to flatten everything inside. For full control use
     `plane` with the sheet polygon (normalised 0–1 image coordinates, tape
     included) and `keep` polygons for fingers. A painted sky must not get
     depth of its own.
   - *Paintings photographed flat, filling the frame:* `plane` with
     `polygon` and `fit` both `[[0,0],[1,0],[1,1],[0,1]]`.
   - *Covers with text over the artwork:* `pin` the text rectangles at one
     value with a `feather` back into the estimate, set that value as the
     image's `focus-depth` option, and add the same rectangles (or slightly
     smaller) as `protect` overlays. For an inset painting, `normalize` the
     inset (`rect`, `radius`, `range`, optional `detrend` and `edge`) and
     `pin` with `outside` set to the inset.
   - *Illustrations / covers:* use `layers` (constant `background`, layers from
     polygons plus `min_luminance`, `min_component` to drop specks, and
     `protect` rectangles). Set the profile's `focus-depth` to the background
     value so the background and text never move. Optional
     `recede: { "y": [y0, y1], "value": v }` lets the background fall away
     between two rows while staying at `background` on those rows (use the
     edges of the protected bands).
   - If no defensible depth exists, leave the image static.
4. **Mark it reviewed:** set `status` to `corrected` or `approved` and re-run
   the script. Maps regenerate only when the source, job or model changes;
   `--force` regenerates everything.
5. **Opt in** under the image's entry in `_galleries/<gallery>.yml`:
   ```yaml
     immersive:
       enabled: true
       depth: "images/depth/<gallery>/<name>.depth.png"
       status: approved
       # optional:
       # options: { strength: 0.008, focus-blur: 0.3 }   # overrides the gallery profile
       # protect: [[0.0, 0.0, 1.0, 0.25]]                # original-pixel overlays (x0,y0,x1,y1)
   ```
6. Preview locally (`bundle exec jekyll serve`), open the image and try the
   switch both ways.

## Tuning

Profiles live in `_data/immersive.yml`; per-image `options` override them.
`strength` is the maximum shift as a fraction of image **height** for a layer
1.0 away from `focus-depth`. Rough apparent shift in % of width is
`strength × |nearness − focus-depth| × height/width × 100`. Starting values
target ≤ 1% (watercolour), 1–2% (photography) and about 1.7% for the cover's
molecule (strength 0.025: 0.025 × |0.8 − 0.3| × 1024/770 × 100), with the
nebula centre moving about 0.7% the other way. The first cover setting
(0.006, flat nebula) moved the molecule only ~0.4% (about 2 px) and was too
subtle to notice. Raise `smoothing` for slower motion. Raise `focus-blur` for
stronger refocusing (WebGPU only). Tilt uses the same strength: about 18° of
tilt reaches the full shift.

## Behaviour and fallbacks

- **Gallery listings** make no GPU, library or depth requests (the switch only
  feature-tests, it creates no GPU context). Only the small controller and
  stylesheet load.
- **WebGPU:** parallax plus refocusing.
- **WebGL2 only:** parallax, no blur.
- **No GPU, insecure page, or a map that fails to load:** the original image,
  with Immersive disabled or falling back silently.
- **Phones / tablets** (no hover-capable fine pointer): `trigger="gyro"`, so the
  image follows the device tilt. Android delivers tilt without a prompt.
  iOS asks for motion access once per page load, and only from a deliberate
  tap: opening an image that has a depth map, or turning the switch on, while
  Immersive is on. Nothing asks on page load or while browsing thumbnails.
  If access is refused, the lightbox stays static (the stored preference is
  not changed). The renderer ignores touches (`pointer-events: none`), so a
  tap still goes to the next image and a long-press still saves the original.
- **`prefers-reduced-motion`** defaults to Original unless you turned the
  switch on. Nothing animates on its own.
- **Keyboard:** Escape closes, Tab stays inside the open lightbox, focus returns
  to the thumbnail, and Space flips the site-wide switch (unless a control has
  focus).
- At most one renderer exists. Closing, navigating or switching off removes
  it, and the element frees its GPU resources on disconnect.

## Disable or roll back

- **Everything, instantly:** set `enabled: false` in `_data/immersive.yml`.
  Gallery pages then render exactly as before (no CSS, no JS, no switch).
- **One image:** set its `immersive.enabled: false`, or delete the block.
- **Back to the three pilots only:** delete the `immersive:` blocks from every
  other image (or set them to `enabled: false`); the maps can stay.
- **Only the cover's stronger effect:** set the `journal-covers` profile back to
  `strength: 0.006`, `focus-blur: 0`, remove `recede` from its job in
  `depth-jobs.json` and regenerate the map.
- **Desktop only (phones static again):** in `applyMode()` in
  `immersive-viewer.js`, add `&& !active.touch` to `want`, and drop
  `askGyro()` from the two tap handlers.
- **Full removal:** revert the commit(s), or delete `_data/immersive.yml`,
  `assets/js/immersive-viewer.js`, `assets/css/immersive-viewer.css`,
  `assets/js/vendor/img-auto-parallax/`, `images/depth/`, `tools/immersive/`,
  the `immersive:` blocks, and the additions to `_layouts/gallery.html`.
  Source images are never modified.

## Upgrading the library

Bump the version in `package.json`, then run `npm install && npm run build`.
Check the changelog and types for renamed attributes. Commit the regenerated
`assets/js/vendor/img-auto-parallax/`.

## Licences

img-auto-parallax and vgpu: MIT (copies next to the bundle). Depth Anything
V2 Small: Apache-2.0. It is used offline only and is not served; see
`node_modules/img-auto-parallax/models/NOTICE.md`. The Base and Large variants
are CC-BY-NC and are not used. Cover artwork is shown unaltered. Depth maps
are derived data stored separately.
