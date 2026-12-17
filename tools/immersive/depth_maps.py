# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "onnxruntime==1.23.2",
#   "numpy==2.3.5",
#   "pillow==12.0.0",
#   "scipy==1.16.3",
# ]
# ///
"""
Offline depth-map generation for the immersive gallery viewer.

Runs Depth Anything V2 Small (the Apache-2.0 ONNX file bundled with
img-auto-parallax, verified by SHA-256) on the CPU, reproducing the
preprocessing and min-max normalisation of `img-auto-parallax-build`
(which needs Node 22+), then applies per-image manual corrections described
in depth-jobs.json:

  plane   Replace depth inside a polygon (e.g. a physical sheet of paper) with
          a planar field. Inverse depth of a plane is affine in image
          coordinates, so an affine fit to the estimated nearness on the
          sheet's border band gives a geometrically coherent surface. Optional
          `keep` polygons (fingers in front of the sheet) keep their estimate
          where it is nearer than the plane.
  layers  Artistic depth for illustrations: a constant background value, plus
          constant-depth layers given by polygons and optional luminance
          thresholds. Optional `recede` lets the background fall smoothly
          away between two rows (equal to `background` at both). `protect`
          rectangles are forced to the background value.
  sheet   A sheet held up in front of the scene, found automatically (the near
          region around the image centre) and replaced by a planar fit.
  normalize  Rescale the estimate inside a region (an inset painting).
  pin     Hold typography rectangles (or everything outside a region) at one
          depth, feathered back into the estimate, so text never moves.

Output: lossless 8-bit grayscale PNG, near = bright (the format
<img-auto-parallax src-depth> reads), plus a .json sidecar recording the
source/model hashes, job hash and review status. Originals are only read.

Usage (from the repository root):
  uv run tools/immersive/depth_maps.py               # generate missing/stale maps
  uv run tools/immersive/depth_maps.py --force       # regenerate all
  uv run tools/immersive/depth_maps.py --only 19.JPG # one job (substring match)
  uv run tools/immersive/depth_maps.py --preview     # also write side-by-side
                                                     # review images to tools/immersive/review/
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
JOBS = HERE / "depth-jobs.json"

IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
MULTIPLE = 14  # Depth Anything patch size; matches MODEL_PRESETS["depth-anything"].multiple


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_source(path: Path) -> Image.Image:
    """Decode and apply EXIF orientation explicitly, as the browser displays it."""
    img = Image.open(path)
    img = ImageOps.exif_transpose(img)
    return img.convert("RGB")


def inference_size(w: int, h: int, resolution: int) -> tuple[int, int]:
    """Same as img-auto-parallax `inferenceSize`."""
    scale = resolution / max(w, h)
    snap = lambda v: max(MULTIPLE, round(v * scale / MULTIPLE) * MULTIPLE)
    return snap(w), snap(h)


def estimate_nearness(session: ort.InferenceSession, img: Image.Image, resolution: int) -> np.ndarray:
    w, h = inference_size(img.width, img.height, resolution)
    # Box filter = area resize, like the upstream build's `resizeRgba`.
    small = np.asarray(img.resize((w, h), Image.Resampling.BOX), dtype=np.float32) / 255.0
    x = ((small - IMAGENET_MEAN) / IMAGENET_STD).transpose(2, 0, 1)[None].astype(np.float32)
    raw = session.run(None, {"pixel_values": x})[0][0].astype(np.float64)
    # Relative output: min-max to 0..1 nearness (1 = nearest), as `normalizeDepth`.
    lo, hi = np.nanmin(raw), np.nanmax(raw)
    return ((raw - lo) / (hi - lo) if hi > lo else np.zeros_like(raw)).astype(np.float32)


def resize_field(field: np.ndarray, size: tuple[int, int]) -> np.ndarray:
    im = Image.fromarray(field.astype(np.float32), mode="F")
    return np.asarray(im.resize(size, Image.Resampling.BILINEAR), dtype=np.float32)


def polygon_mask(poly: list[list[float]], size: tuple[int, int]) -> np.ndarray:
    """Polygon in normalised 0..1 image coordinates -> boolean mask of `size`."""
    w, h = size
    im = Image.new("L", size, 0)
    ImageDraw.Draw(im).polygon([(x * w, y * h) for x, y in poly], fill=255)
    return np.asarray(im) > 127


def _morph(mask: np.ndarray, px: int, grow: bool) -> np.ndarray:
    """Round (Gaussian-thresholded) dilation/erosion by about `px` pixels."""
    if px <= 0:
        return mask
    src = mask if grow else ~mask
    im = Image.fromarray((src * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px / 2))
    out = np.asarray(im) > 6  # ~2 sigma from the edge
    return out if grow else ~out


def erode(mask: np.ndarray, px: int) -> np.ndarray:
    return _morph(mask, px, grow=False)


def dilate(mask: np.ndarray, px: int) -> np.ndarray:
    return _morph(mask, px, grow=True)


def fit_affine(field: np.ndarray, sample: np.ndarray) -> tuple[np.ndarray, dict]:
    """Robust (trimmed) least squares nearness = a*x + b*y + c over `sample` pixels."""
    h, w = field.shape
    ys, xs = np.nonzero(sample)
    u, v, z = xs / w, ys / h, field[ys, xs].astype(np.float64)
    keep = np.ones_like(z, dtype=bool)
    coef = np.zeros(3)
    for _ in range(4):
        A = np.stack([u[keep], v[keep], np.ones(keep.sum())], axis=1)
        coef, *_ = np.linalg.lstsq(A, z[keep], rcond=None)
        resid = np.abs(np.stack([u, v, np.ones_like(u)], 1) @ coef - z)
        keep = resid <= np.quantile(resid[keep], 0.8)
    yy, xx = np.mgrid[0:h, 0:w]
    plane = (coef[0] * xx / w + coef[1] * yy / h + coef[2]).astype(np.float32)
    return plane, {"a": float(coef[0]), "b": float(coef[1]), "c": float(coef[2]), "samples": int(keep.sum())}


def apply_plane(field: np.ndarray, rgb: np.ndarray, c: dict) -> tuple[np.ndarray, dict]:
    h, w = field.shape
    sheet = polygon_mask(c["polygon"], (w, h))
    keep = np.zeros_like(sheet)
    for poly in c.get("keep", []):
        keep |= polygon_mask(poly, (w, h))
    # Fit on the border band of the sheet (paper margin / tape), away from the
    # painted area, where the estimator sees the physical paper.
    band_px = max(2, round(c.get("band", 0.03) * min(w, h)))
    inner = erode(sheet, band_px)
    band = sheet & ~inner & ~dilate(keep, band_px)
    if "fit" in c:  # optional explicit fit region instead of the border band
        band = polygon_mask(c["fit"], (w, h)) & ~keep
    plane, info = fit_affine(field, erode(band, 1))
    plane += float(c.get("offset", 0.0))
    out = field.copy()
    replace = sheet & ~(keep & (field > plane + c.get("keep_margin", 0.02)))
    out[replace] = plane[replace]
    info["replaced_px"] = int(replace.sum())
    return np.clip(out, 0, 1), info


def apply_layers(field: np.ndarray, rgb: np.ndarray, c: dict) -> tuple[np.ndarray, dict]:
    h, w = field.shape
    out = np.full_like(field, float(c["background"]))
    # Optional gentle recession of the background between two rows: equal to
    # `background` at y0 and y1 (so protected bands above/below never shear)
    # and reaching `value` midway, following a sine bump.
    recede = c.get("recede")
    if recede:
        y0, y1 = recede["y"]
        ys = (np.arange(h, dtype=np.float32) + 0.5) / h
        t = np.clip((ys - y0) / (y1 - y0), 0.0, 1.0)
        bump = np.sin(np.pi * t)
        out += (float(recede["value"]) - float(c["background"])) * bump[:, None]
    lum = (rgb.astype(np.float32) @ np.array([0.2126, 0.7152, 0.0722], np.float32)) / 255.0
    info = {"layers": []}
    for layer in c.get("layers", []):
        m = polygon_mask(layer["polygon"], (w, h))
        if "min_luminance" in layer:
            m &= lum >= float(layer["min_luminance"])
        # Close small gaps (bonds between atoms) and drop isolated specks.
        close = round(layer.get("close", 0.0) * min(w, h))
        if close:
            m = erode(dilate(m, close), close)
        open_ = round(layer.get("open", 0.0) * min(w, h))
        if open_:
            m = dilate(erode(m, open_), open_)
        # Keep only connected parts larger than `min_component` (fraction of the
        # image area): drops loose dust specks so the layer is one rigid object.
        if layer.get("min_component"):
            labels, n = ndimage.label(m)
            sizes = ndimage.sum(m, labels, range(1, n + 1))
            big = np.nonzero(sizes >= layer["min_component"] * w * h)[0] + 1
            m = np.isin(labels, big)
            m = ndimage.binary_fill_holes(m)
        grow = round(layer.get("grow", 0.0) * min(w, h))
        m = dilate(m, grow)
        out[m] = float(layer["value"])
        info["layers"].append({"value": layer["value"], "px": int(m.sum())})
    for rect in c.get("protect", []):
        x0, y0, x1, y1 = rect
        out[round(y0 * h):round(y1 * h), round(x0 * w):round(x1 * w)] = float(c["background"])
    return out, info


def otsu(values: np.ndarray) -> float:
    hist, edges = np.histogram(values, bins=256, range=(0.0, 1.0))
    p = hist.astype(np.float64) / max(1, hist.sum())
    w = np.cumsum(p)
    mu = np.cumsum(p * (edges[:-1] + edges[1:]) / 2)
    between = (mu[-1] * w - mu) ** 2 / np.maximum(w * (1 - w), 1e-12)
    return float(edges[int(np.argmax(between)) + 1])


def apply_sheet(field: np.ndarray, rgb: np.ndarray, c: dict) -> tuple[np.ndarray, dict]:
    """A sheet of paper held up (or lying) in front of the scene, found
    automatically: the connected near region (Otsu threshold on the estimate)
    that contains `seed` (default: the image centre), holes filled. It is
    replaced by a robust affine (planar) fit, so the painting on it never
    bulges or dips with its painted content. A desk or wall that touches the
    sheet is dropped by keeping only pixels within `tolerance` of the plane. Fingers in front of the sheet
    keep their estimate where they are more than `keep_margin` nearer."""
    h, w = field.shape
    thr = float(c.get("threshold", otsu(field)))
    m = field >= thr
    if c.get("open"):
        px = max(1, round(c["open"] * min(w, h)))
        m = dilate(erode(m, px), px)
    labels, n = ndimage.label(m)
    sx, sy = c.get("seed", [0.5, 0.5])
    lab = labels[min(h - 1, int(sy * h)), min(w - 1, int(sx * w))]
    if lab == 0:  # seed fell in a gap: take the largest near component
        sizes = ndimage.sum(m, labels, range(1, n + 1))
        lab = int(np.argmax(sizes)) + 1
    sheet = ndimage.binary_fill_holes(labels == lab)
    if "polygon" in c:
        sheet &= polygon_mask(c["polygon"], (w, h))
    plane, info = fit_affine(field, erode(sheet, 2))
    # Refine: a desk or wall touching the sheet joins the near region but does
    # not lie on the sheet's plane. Keep the pixels within `tolerance` of the
    # fit (painted dips inside the sheet come back as filled holes), then refit.
    tol = c.get("tolerance", 0.06)
    for _ in range(2 if tol else 0):
        near_plane = sheet & (np.abs(field - plane) < tol)
        labels, n = ndimage.label(near_plane)
        if n == 0:
            break
        sizes = ndimage.sum(near_plane, labels, range(1, n + 1))
        sheet = ndimage.binary_fill_holes(labels == int(np.argmax(sizes)) + 1)
        plane, info = fit_affine(field, erode(sheet, 2))
    out = field.copy()
    margin = c.get("keep_margin", 0.06)
    replace = sheet if margin is None else sheet & ~(field > plane + margin)
    out[replace] = plane[replace]
    info.update({"threshold": round(thr, 3), "sheet_px": int(sheet.sum()), "replaced_px": int(replace.sum())})
    return np.clip(out, 0, 1), info


def region_mask(c: dict, size: tuple[int, int]) -> np.ndarray:
    """`rect` [x0, y0, x1, y1] with optional corner `radius` (fraction of width), or `polygon`."""
    w, h = size
    if "polygon" in c:
        return polygon_mask(c["polygon"], size)
    x0, y0, x1, y1 = c["rect"]
    im = Image.new("L", size, 0)
    ImageDraw.Draw(im).rounded_rectangle([x0 * w, y0 * h, x1 * w - 1, y1 * h - 1], radius=c.get("radius", 0) * w, fill=255)
    return np.asarray(im) > 127


def apply_normalize(field: np.ndarray, rgb: np.ndarray, c: dict) -> tuple[np.ndarray, dict]:
    """Rescale the estimate inside a region (e.g. an inset painting on a cover)
    from its own 2nd..98th percentile to `range`. Optional `detrend` (a blur
    radius as a fraction of the shorter side) first removes large-scale shape;
    `edge` (fraction of the shorter side) fades to the far end of `range`
    towards the border."""
    h, w = field.shape
    m = region_mask(c, (w, h))
    field = field.copy()
    if c.get("detrend"):
        # Remove the large-scale trend inside the region (e.g. a "bowl" the
        # estimator reads from an inset's border), keeping local objects.
        sigma = c["detrend"] * min(w, h)
        wsum = ndimage.gaussian_filter(m.astype(np.float32), sigma)
        trend = ndimage.gaussian_filter(np.where(m, field, 0).astype(np.float32), sigma) / np.maximum(wsum, 1e-6)
        field[m] = field[m] - trend[m]
    lo_p, hi_p = np.percentile(field[m], [2, 98])
    lo, hi = c["range"]
    out = field.copy()
    out[m] = lo + (np.clip(field[m], lo_p, hi_p) - lo_p) / max(1e-6, hi_p - lo_p) * (hi - lo)
    if c.get("edge"):  # fade to the far end of `range` towards the region's border
        t = np.clip(ndimage.distance_transform_edt(m) / (c["edge"] * min(w, h)), 0, 1)
        fade = t * t * (3 - 2 * t)
        out[m] = lo + (out[m] - lo) * fade[m]
    return out, {"source_range": [round(float(lo_p), 3), round(float(hi_p), 3)]}


def apply_pin(field: np.ndarray, rgb: np.ndarray, c: dict) -> tuple[np.ndarray, dict]:
    """Hold rectangles (typography) exactly at `value` (use the profile's
    focus-depth, so they never move), blending back to the estimate over
    `feather` (fraction of the shorter side). `outside` pins everything
    outside a region instead (a cover's frame around an inset)."""
    h, w = field.shape
    pinned = np.zeros((h, w), bool)
    for x0, y0, x1, y1 in c.get("rects", []):
        pinned[round(y0 * h):round(y1 * h), round(x0 * w):round(x1 * w)] = True
    if "outside" in c:
        pinned |= ~region_mask(c["outside"], (w, h))
    feather = c.get("feather", 0.0) * min(w, h)
    if feather > 0:
        dist = ndimage.distance_transform_edt(~pinned)
        t = np.clip(1 - dist / feather, 0, 1)
        weight = t * t * (3 - 2 * t)  # smoothstep: 1 on the pin, 0 at `feather` away
    else:
        weight = pinned.astype(np.float32)
    out = weight * float(c["value"]) + (1 - weight) * field
    return out.astype(np.float32), {"pinned_px": int(pinned.sum())}


CORRECTIONS = {"plane": apply_plane, "layers": apply_layers, "sheet": apply_sheet,
               "normalize": apply_normalize, "pin": apply_pin}


def to_png(field: np.ndarray, levels: int) -> Image.Image:
    """Same quantisation as `nearnessToRgba`; stored as 8-bit grayscale."""
    steps = min(255, max(1, round(levels) - 1))
    v = np.round(np.round(np.clip(field, 0, 1) * steps) * 255 / steps).astype(np.uint8)
    return Image.fromarray(v, mode="L")


def review_image(src: Image.Image, raw: np.ndarray, final: np.ndarray, out: Path) -> None:
    """Original | raw estimate | final map, for the manual review step."""
    th = 480
    tw = round(src.width * th / src.height)
    tiles = [
        src.resize((tw, th), Image.Resampling.LANCZOS),
        to_png(resize_field(raw, (tw, th)), 256).convert("RGB"),
        to_png(resize_field(final, (tw, th)), 256).convert("RGB"),
    ]
    sheet = Image.new("RGB", (tw * 3 + 20, th), "white")
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * (tw + 10), 0))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, quality=88)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only", help="run jobs whose src contains this string")
    ap.add_argument("--preview", action="store_true", help="write review sheets to tools/immersive/review/")
    args = ap.parse_args()

    cfg = json.loads(JOBS.read_text())
    model_path = (HERE / cfg["model"]["path"]).resolve()
    if not model_path.exists():
        print(f"Model not found: {model_path}\nRun `npm ci` in tools/immersive first.", file=sys.stderr)
        return 1
    model_hash = sha256(model_path)
    if model_hash != cfg["model"]["sha256"]:
        print(f"Model SHA-256 mismatch: {model_hash}", file=sys.stderr)
        return 1

    session = None
    for job in cfg["jobs"]:
        if args.only and args.only not in job["src"]:
            continue
        src_path, out_path = ROOT / job["src"], ROOT / job["out"]
        meta_path = out_path.with_suffix(".json")
        job_hash = hashlib.sha256(json.dumps(job, sort_keys=True).encode()).hexdigest()[:16]
        src_hash = sha256(src_path)
        if not args.force and out_path.exists() and meta_path.exists():
            meta = json.loads(meta_path.read_text())
            if meta.get("source_sha256") == src_hash and meta.get("job") == job_hash and meta.get("model_sha256") == model_hash:
                print(f"up to date  {job['out']}")
                if not args.preview:
                    continue
        if session is None:
            opts = ort.SessionOptions()
            # The fp16 graph trips an ORT CPU fusion pass at higher levels.
            opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
            session = ort.InferenceSession(str(model_path), opts, providers=["CPUExecutionProvider"])

        src = load_source(src_path)
        raw = estimate_nearness(session, src, int(job.get("resolution", 518)))
        long_side = int(job.get("size", max(raw.shape)))
        scale = long_side / max(src.width, src.height)
        size = (max(1, round(src.width * scale)), max(1, round(src.height * scale)))
        field = resize_field(raw, size)
        rgb = np.asarray(src.resize(size, Image.Resampling.BOX))
        info = []
        for c in job.get("corrections", []):
            field, i = CORRECTIONS[c["type"]](field, rgb, c)
            info.append({"type": c["type"], **i})

        out_path.parent.mkdir(parents=True, exist_ok=True)
        to_png(field, int(job.get("levels", 256))).save(out_path, optimize=True)
        meta = {
            "source": job["src"],
            "source_sha256": src_hash,
            "source_size": [src.width, src.height],
            "map_size": list(size),
            "model": "Depth Anything V2 Small (q4f16 ONNX, Apache-2.0)",
            "model_sha256": model_hash,
            "encoding": "8-bit grayscale PNG, near = bright",
            "job": job_hash,
            "status": job.get("status", "automatic"),
            "corrections": info,
            "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        }
        meta_path.write_text(json.dumps(meta, indent=2) + "\n")
        print(f"generated   {job['out']}  {size[0]}x{size[1]}  [{meta['status']}]")
        if args.preview:
            review_image(src, raw, field, HERE / "review" / (Path(job["out"]).stem + ".jpg"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
