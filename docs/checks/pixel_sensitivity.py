"""Bound the effect of one flagged height on C's low ray. See ../confidence.md."""
import argparse
import json
from math import dist
from pathlib import Path

import numpy as np

import confidence

HERE = Path(__file__).resolve().parent
ray = confidence.ray
course = ray["course"]
START = (-ray["STOPS"]["C"], course.PARKING_NORTH_M)
END = course.RELAY
TIP = min(course.MAST_TIPS_M)


def post_weights(pixel):
    """Native bilinear coefficient at every close-grid post before rounding."""
    r, c = np.indices((257, 257))
    line, sample = confidence.project(2 * (c - 128), 2 * (128 - r))
    weights = (np.maximum(0, 1 - abs(line - pixel[0]))
               * np.maximum(0, 1 - abs(sample - pixel[1])))
    # For the terrain envelopes to order the gaps, both tips must stay fixed.
    for point in [(0, 0), START, END]:
        if course.height(weights, *point) != 0:
            raise ValueError("Pixel affects the datum or a ray endpoint")
    return weights


def bounds_cm(weights, shift_m):
    """Enclose the change in rounded posts for unknown sub-centimetre residuals."""
    delta = 100 * shift_m * weights
    # For non-integral d, round(x+d)-round(x) is floor(d) or ceil(d).
    # At an odd integer, ties-to-even could invalidate that argument.
    active = delta[weights > 0]
    if np.any(abs(active - np.rint(active)) < 1e-6):
        raise ValueError("Weighted change too close to an integer centimetre")
    return np.floor(delta), np.ceil(delta)


def solve(grid):
    return ray["path"](grid, START, END, TIP, "bilinear")


def measure(state, nominal):
    """Signed displacement in the horizontal plane, positive toward the relay."""
    point = state["first_hit_en_m"]
    shift = dist(START, point) - dist(START, nominal["first_hit_en_m"])
    return {"hit_east_of_rover_m": round(point[0] - START[0], 6),
            "hit_shift_along_path_m": round(shift, 6),
            "clearance_m": state["clearance_m"], "minimum_en_m": state["minimum_en_m"]}


def audit(grid_path):
    grid = course.load(grid_path)
    source = json.loads((HERE / "confidence.json").read_text())
    reference = json.loads((HERE / "ray-audit.json").read_text())
    if not (source["grid_sha256"] == reference["grid_sha256"] == course.GRID_SHA256
            and source["pds_sha256"] == confidence.SHA256):
        raise ValueError("Inconsistent source records")
    row, = [r for r in reference["paths"] if r["stop"] == "C" and r["tip_m"] == TIP]
    nominal = solve(grid)
    if nominal != row["methods"]["bilinear"]:
        raise ValueError("Nominal geometry differs from ray audit")
    entry = source["paths"]["C"][str(TIP)]
    pixel, = entry["bilinear"]["first_hit_code3_rc0"]
    weights = post_weights(pixel)
    at_hit = course.height(weights, *nominal["first_hit_en_m"])
    if np.count_nonzero(weights) != 4 or at_hit <= 0:
        raise ValueError("Unexpected source support at first contact")

    scenarios = {}
    for shift in (-1, 1):
        lower, upper = bounds_cm(weights, shift)
        # Nonnegative interpolation weights and fixed tips mean higher
        # terrain can only move first contact earlier or leave it unchanged.
        scenarios[str(shift)] = {
            "single_pixel_upper_terrain": measure(solve(grid + upper * .01), nominal),
            "single_pixel_lower_terrain": measure(solve(grid + lower * .01), nominal),
            "all_code3_from_confidence": measure(entry["bilinear_shifted"][str(shift)], nominal),
        }
    return {
        "grid_sha256": course.GRID_SHA256, "pixel_rc0": pixel,
        "rover_en_m": START, "relay_en_m": END, "rover_tip_m": TIP,
        "post_weights_rc0": [[int(r), int(c), round(float(weights[r, c]), 9)]
                             for r, c in np.argwhere(weights > 0)],
        "weight_at_nominal_hit": round(float(at_hit), 7),
        "nominal": measure(nominal, nominal), "native_shift_m": scenarios,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("grid", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = json.dumps(audit(args.grid), indent=2, allow_nan=False) + "\n"
    if args.check:
        if output != Path(__file__).with_suffix(".json").read_text():
            raise SystemExit("Single-pixel sensitivity differs from reference")
        print("Reproduced both single-pixel envelopes for C at 1.5 m")
    else:
        print(output, end="")
