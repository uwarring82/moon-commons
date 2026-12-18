"""Reproduce the clearance table in docs/first-signal.md.

Usage:
    python3 first-signal-course.py path/to/apollo11-relief.i16

The grid is Moon Twin's close Apollo 11 survey (data/terrain/apollo11-relief.i16
at revision fe359da): 257 x 257 posts, 2 m apart, signed 16-bit little-endian,
0.01 m per count, row 0 north, heights relative to the central Eagle sample.
Coordinates below are metres east and north of Eagle.

"Clearance" is the least height of the straight path between two mast tips
above the ground between them. The drop of the lunar surface below the chord
is included. A negative value means the ground blocks the path. This models a
clear geometric path only. It says nothing about whether real radios would
connect.
"""
import sys

import numpy as np

MOON_RADIUS_M = 1_737_400.0
SPACING_M = 2.0
HALF_WIDTH_M = 256.0

RELAY = (84.0, 132.0)       # simulated practice relay, east and north of Eagle
RELAY_TIP_M = 3.0           # game assumption
MAST_TIPS_M = (1.5, 3.5)    # mast lowered and raised, game assumptions
PARKING_NORTH_M = 120.0
PARKING_WEST_M = (180, 196, 212, 220, 236)


def load(path):
    grid = np.fromfile(path, dtype="<i2")
    return grid.reshape(257, 257).astype(float) * 0.01


def height(grid, east, north):
    x = (np.asarray(east, float) + HALF_WIDTH_M) / SPACING_M
    y = (HALF_WIDTH_M - np.asarray(north, float)) / SPACING_M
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


def main(path):
    grid = load(path)
    print(f"relay ground {height(grid, *RELAY):+.1f} m, "
          f"{np.hypot(*RELAY):.0f} m from Eagle")
    print("west of Eagle  ground   tip 1.5 m   tip 3.5 m")
    for west in PARKING_WEST_M:
        spot = (-float(west), PARKING_NORTH_M)
        cells = "   ".join(
            f"{clearance(grid, spot, RELAY, tip, RELAY_TIP_M):+9.1f}"
            for tip in MAST_TIPS_M)
        print(f"{west:>10d} m  {height(grid, *spot):+6.1f}   {cells}")


if __name__ == "__main__":
    main(sys.argv[1])
