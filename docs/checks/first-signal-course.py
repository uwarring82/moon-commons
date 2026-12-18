"""Reproduce the clearance table and two sensitivity checks in docs/first-signal.md.

Usage:
    python3 first-signal-course.py path/to/apollo11-relief.i16

The grid is Moon Twin's close Apollo 11 survey (data/terrain/apollo11-relief.i16
at revision fe359da06f908c9222ec32c2ecd5d74619ecaa5b).
It has 257 x 257 posts, 2 m apart, signed 16-bit little-endian,
0.01 m per count, row 0 north, heights relative to the central Eagle sample.
Coordinates below are metres east and north of Eagle.

"Clearance" is the minimum sampled height of the straight path between two
mast tips above bilinearly interpolated terrain. The lunar surface bulges
above the chord, reducing clearance. A negative value means the ground
blocks the path. Geometric clearance alone cannot establish radio contact.
"""
import hashlib
from pathlib import Path
import sys

import numpy as np

GRID_SHA256 = "27861b1a37572592eec1f4dc219e7ebd7c853f3bb24165836db0dd36ab1430a2"
MOON_RADIUS_M = 1_737_400.0
SPACING_M = 2.0
HALF_WIDTH_M = 256.0

RELAY = (84.0, 132.0)       # simulated practice relay, east and north of Eagle
RELAY_TIP_M = 3.0           # game assumption
MAST_TIPS_M = (1.5, 3.5)    # mast lowered and raised, game assumptions
PARKING_NORTH_M = 120.0
PARKING_WEST_M = (180, 196, 210, 212, 220, 236)
GUIDED_SIGNS = {180: (1, 1), 210: (-1, 1), 236: (-1, -1)}


def load(path):
    data = Path(path).read_bytes()
    if hashlib.sha256(data).hexdigest() != GRID_SHA256:
        raise ValueError("Expected the pinned Moon Twin Apollo 11 grid. Check SHA-256.")
    grid = np.frombuffer(data, dtype="<i2")
    return grid.reshape(257, 257).astype(float) * 0.01


def height(grid, east, north):
    x = (np.asarray(east, float) + HALF_WIDTH_M) / SPACING_M
    y = (HALF_WIDTH_M - np.asarray(north, float)) / SPACING_M
    if not (np.all((0 <= x) & (x <= 256)) and np.all((0 <= y) & (y <= 256))):
        raise ValueError("Coordinates outside the close survey")
    x0 = np.clip(np.floor(x).astype(int), 0, 255)
    y0 = np.clip(np.floor(y).astype(int), 0, 255)
    fx, fy = x - x0, y - y0
    return (grid[y0, x0] * (1 - fx) * (1 - fy) + grid[y0, x0 + 1] * fx * (1 - fy)
            + grid[y0 + 1, x0] * (1 - fx) * fy + grid[y0 + 1, x0 + 1] * fx * fy)


def clearance(grid, a, b, tip_a, tip_b):
    distance = float(np.hypot(b[0] - a[0], b[1] - a[1]))
    t = np.linspace(0, 1, max(int(distance), 8) + 1)
    ground = height(grid, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    along = t * distance
    bulge = along * (distance - along) / (2 * MOON_RADIUS_M)
    ray = (ground[0] + tip_a) * (1 - t) + (ground[-1] + tip_b) * t
    return float((ray[1:-1] - ground[1:-1] - bulge[1:-1]).min())


def margins(grid, spot, relay):
    return np.array([clearance(grid, spot, relay, tip, RELAY_TIP_M)
                     for tip in MAST_TIPS_M])


def check_positions(grid):
    # Vary one endpoint at a time. Both tips remain at fixed heights above
    # the local ground. These are geometry checks, not a terrain error model.
    angles = np.deg2rad(np.arange(0, 360, 15))
    relays = RELAY + 12 * np.column_stack((np.cos(angles), np.sin(angles)))
    offsets = np.linspace(-2, 2, 9)
    for west in PARKING_WEST_M:
        spot = (-west, PARKING_NORTH_M)
        nominal = margins(grid, spot, RELAY)
        moved = np.array([margins(grid, spot, r) for r in relays])
        if not np.all(np.sign(moved) == np.sign(nominal)):
            raise AssertionError(f"Outcome changed at {west} m after moving relay")
        low, high = np.max(np.abs(moved - nominal), axis=0)
        print(f"{west} m: largest change over 24 relay positions {low:.3f}, {high:.3f} m")
        if west in GUIDED_SIGNS:
            parked = np.array([margins(grid, (-west + dx, PARKING_NORTH_M + dy), RELAY)
                               for dx in offsets for dy in offsets])
            if not np.all(np.sign(parked) == GUIDED_SIGNS[west]):
                raise AssertionError(f"Unexpected guided outcome near {west} m")
            print(f"  Guided stop: {len(parked)} positions, minimum absolute "
                  f"clearance {np.abs(parked).min():.3f} m")


def main(path):
    grid = load(path)
    print(f"relay ground {height(grid, *RELAY):+.1f} m, "
          f"{np.hypot(*RELAY):.0f} m from Eagle")
    print("west of Eagle  ground   tip 1.5 m   tip 3.5 m")
    for west in PARKING_WEST_M:
        spot = (-float(west), PARKING_NORTH_M)
        cells = "   ".join(f"{value:+9.1f}" for value in margins(grid, spot, RELAY))
        print(f"{west:>10d} m  {height(grid, *spot):+6.1f}   {cells}")
    check_positions(grid)


if __name__ == "__main__":
    main(sys.argv[1])
