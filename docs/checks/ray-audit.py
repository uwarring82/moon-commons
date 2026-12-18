"""Audit Trial 01 on Moon Twin's pinned Apollo 11 grid and base triangles.

Run python3 docs/checks/ray-audit.py ../moon-twin/data/terrain/apollo11-relief.i16
to write JSON to stdout. Pass --check to reproduce the checked-in reference.
The calculation uses metres east and north of Eagle, from rover to relay.
"""
import argparse
import json
from pathlib import Path
import runpy
import subprocess
from types import SimpleNamespace

import numpy as np

HERE = Path(__file__).resolve().parent
course = SimpleNamespace(**runpy.run_path(str(HERE / "first-signal-course.py")))
STOPS = {"A": 180, "B": 210, "C": 236}
METHODS = ("sampled", "bilinear", "SW-NE", "NW-SE")
TIPS, RELAY = course.MAST_TIPS_M, course.RELAY


def surface(grid, east, north, method):
    """Weights from the south-west of each cell, indices from the north-west."""
    x = (east + course.HALF_WIDTH_M) / course.SPACING_M
    y = (north + course.HALF_WIDTH_M) / course.SPACING_M
    if not np.all((0 <= x) & (x <= 256) & (0 <= y) & (y <= 256)):
        raise ValueError("Outside close survey")
    i, j = np.minimum(x, 255).astype(int), np.minimum(y, 255).astype(int)
    u, v = x - i, y - j
    if method in ("bilinear", "sampled"):
        w = u * v
    elif method == "SW-NE":
        w = np.minimum(u, v)
    elif method == "NW-SE":
        w = np.maximum(0, u + v - 1)
    else:
        raise ValueError(method)
    return ((1 - u - v + w) * grid[256 - j, i] + (u - w) * grid[256 - j, i + 1]
            + (v - w) * grid[255 - j, i] + w * grid[255 - j, i + 1])


def crossings(a, b):
    """Fractions at crossings of the grid lines strictly inside the ray."""
    if a == b:
        return np.empty(0)
    step = course.SPACING_M
    lines = np.arange(np.floor(min(a, b) / step) + 1, np.ceil(max(a, b) / step)) * step
    return (lines - a) / (b - a)


def knots(start, end, method):
    """Partition where the bilinear polynomial or triangle can change."""
    x, y = start
    X, Y = end
    cuts = [[0, 1], crossings(x, X), crossings(y, Y)]
    if method == "SW-NE":
        cuts.append(crossings(x - y, X - Y))
    if method == "NW-SE":
        cuts.append(crossings(x + y, X + Y))
    return np.unique(np.concatenate(cuts))


def extrema(t, gap, middle):
    """Insert all interior minima. Normalized local coordinate s runs 0 to 1."""
    # The gap on each interval is exactly a*s**2 + b*s + c,
    # including the bulge correction for the tangent-plane approximation.
    a = 2 * (gap[:-1] + gap[1:] - 2 * middle)
    b = gap[1:] - gap[:-1] - a
    ix = np.flatnonzero((b < 0) & (2 * a + b > 0))
    s = -b[ix] / (2 * a[ix])
    return (np.insert(t, ix + 1, t[ix] + s * (t[ix + 1] - t[ix])),
            np.insert(gap, ix + 1, gap[ix] + b[ix] * s / 2))


def path(grid, start, end, tip, method, *, margin_only=False):
    """Use a separate interpolation implementation even for sampled rays."""
    dx, dy = np.subtract(end, start)
    distance = np.hypot(dx, dy)
    sampled = method == "sampled"
    if sampled:
        t = np.linspace(0, 1, max(int(distance), 8) + 1)
        query = t
    else:
        t = knots(start, end, method)
        query = np.concatenate((t, (t[:-1] + t[1:]) / 2))
    z = surface(grid, start[0] + dx * query, start[1] + dy * query, method)
    rover, relay = z[0] + tip, z[len(t) - 1] + course.RELAY_TIP_M
    gap = (rover * (1 - query) + relay * query - z
           - distance**2 / (2 * course.MOON_RADIUS_M) * query * (1 - query))
    if sampled:
        k = 1 + np.argmin(gap[1:-1])  # Trial 01 only samples the interior.
    else:
        t, gap = extrema(t, gap[:len(t)], gap[len(t):])
        k = np.argmin(gap)  # Closed minimum, possibly the limiting tip.
    if margin_only:
        return gap[k]

    def position(f):
        return [round(float(start[0] + dx * f), 6), round(float(start[1] + dy * f), 6)]

    hit = None
    if gap[k] <= 0:
        i = np.flatnonzero(gap <= 0)[0]
        lo, hi = t[i - 1], t[i]
        if sampled:
            hit = position(lo + (hi - lo) * gap[i - 1] / (gap[i - 1] - gap[i]))
        else:
            # First nonpositive knot or vertex brackets the first contact.
            # A tangent contact at a vertex is also a blocked path.
            for _ in range(42):
                mid = (lo + hi) / 2
                h = surface(grid, start[0] + dx * mid, start[1] + dy * mid, method)
                ray = rover * (1 - mid) + relay * mid
                if ray - h > distance**2 / (2 * course.MOON_RADIUS_M) * mid * (1 - mid):
                    lo = mid
                else:
                    hi = mid
            hit = position(hi)
    return {"clearance_m": round(float(gap[k]), 6), "minimum_en_m": position(t[k]),
            "first_hit_en_m": hit}


def stress(grid, start, tip):
    """Deterministic challenges to continuous bilinear geometry, no probabilities."""
    offsets = np.arange(-2, 2.01, 0.5)
    moved = [path(grid, np.add(start, (x, y)), np.add(RELAY, (x, y)), tip,
                  "bilinear", margin_only=True) for x in offsets for y in offsets]
    # One spatially coherent error across the ridge. Re-anchor both tips on
    # every perturbed surface. A pure common offset or affine tilt cancels.
    east = np.arange(-256, 257, 2)
    ridge = np.exp(-0.5 * ((east + 180) / 8) ** 2)
    raised = [path(grid + amplitude * ridge, start, RELAY, tip, "bilinear", margin_only=True)
              for amplitude in (-1, 1)]
    return {"registration_min_max_m": np.round([min(moved), max(moved)], 6).tolist(),
            "ridge_minus_plus_m": np.round(raised, 6).tolist()}


def stops(grid):
    rows = []
    for stop, west in STOPS.items():
        start = (-west, course.PARKING_NORTH_M)
        for tip in TIPS:
            methods = {m: path(grid, start, RELAY, tip, m) for m in METHODS}
            original = course.clearance(grid, start, RELAY, tip, course.RELAY_TIP_M)
            if methods["sampled"]["clearance_m"] != round(original, 6):
                raise ValueError("Sampled reference differs from Trial 01")
            rows.append({"stop": stop, "tip_m": tip, "rover_en_m": start, "relay_en_m": RELAY,
                         "methods": methods, "bilinear_stress": stress(grid, start, tip)})
    return rows


def moon_twin(root):
    """Call the pinned surveyGround implementation with local files only."""
    from hashlib import sha256
    hashes = {
        "explorer/terrain.js": "cce3c943b6d5ddc1c311c815ce9650eb7dfd20b66c243220bbd6b5f3c4bcc0a2",
        "data/terrain/grids.json": "e3a3ef001478ac4888b96277a6d228b110055f9432eea0af5d3657f865c19c0c",
        "data/terrain/apollo11-regional.i16": "88ae597d6febbf742e0dbdc6826d798e37bc9f36bcc2975d2aca6f3f81a863f7",
        "data/terrain/apollo11-relief.i16": course.GRID_SHA256,
    }
    for name, expected in hashes.items():
        if sha256((root / name).read_bytes()).hexdigest() != expected:
            raise ValueError(f"{name} differs from pinned Moon Twin revision")
    args = dict(relay=RELAY, relayTip=course.RELAY_TIP_M, tips=TIPS,
                north=course.PARKING_NORTH_M, stops=list(STOPS.values()))
    return json.loads(subprocess.check_output([
        "node", HERE / "moon-twin-rays.mjs",
        root, json.dumps(args)]))


def scan_track(grid, rendered):
    """Report each detected sign change on the same cm mesh as derive.py."""
    out = {}
    for method in (*METHODS, "moon-twin"):
        if method == "moon-twin":
            margins = np.array(rendered)
        else:
            margins = np.array([[path(grid, (-cm / 100, course.PARKING_NORTH_M),
                                      RELAY, tip, method, margin_only=True) for tip in TIPS]
                                for cm in range(18000, 23601)])
        if method == "sampled":
            reference = margins
        out[method] = []
        for j, tip in enumerate(TIPS):
            clear = margins[:, j] > 0
            indices = np.flatnonzero(clear[:-1] != clear[1:])
            out[method].append({
                "tip_m": tip,
                "sign_change_brackets_west_m": [[int(i + 18000) / 100, int(i + 18001) / 100]
                                                for i in indices],
                "different_from_sampled_count": int(np.count_nonzero(clear != (reference[:, j] > 0))),
                "max_abs_delta_from_sampled_m": round(float(abs(margins[:, j] - reference[:, j]).max()), 6),
            })
    return out


def audit(pathname):
    grid = course.load(pathname)
    rows = stops(grid)
    mesh = moon_twin(pathname.resolve().parents[2])
    for row, geometry in zip(rows, mesh["guided"], strict=True):
        row["methods"]["moon-twin"] = geometry
    return {
        "moon_twin_revision": "fe359da06f908c9222ec32c2ecd5d74619ecaa5b",
        "grid_sha256": course.GRID_SHA256,
        "en_origin": "Eagle, east and north in metres",
        "relay_tip_m": course.RELAY_TIP_M,
        "stress": {
            "registration": "Common endpoint shifts on each axis from -2 to +2 m every 0.5 m",
            "ridge": "Change all posts by -1 or +1 m times exp(-0.5*((east_m+180)/8)^2)",
            "interpretation": "Deterministic scenarios. Recompute both antenna elevations each time."
        },
        "paths": rows,
        "scan_180_to_236_west_step_0.01_m": scan_track(grid, mesh["scan"]),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("grid", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = json.dumps(audit(args.grid), indent=2, allow_nan=False) + "\n"
    if args.check:
        if output != Path(__file__).with_suffix(".json").read_text():
            raise SystemExit("Ray audit differs from the reference")
        print("Reproduced all six paths, stress scenarios and 56 m sign scans")
    else:
        print(output, end="")
