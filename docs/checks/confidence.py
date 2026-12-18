"""Reproduce the Apollo 11 confidence audit. See ../confidence.md for the inputs.

python3 docs/checks/confidence.py path/to/apollo11-relief.i16 path/to/pds --check
"""
import argparse
from collections import Counter
import hashlib
import json
from math import ceil, cos, floor, radians
from pathlib import Path
import re
import runpy

import numpy as np

HERE = Path(__file__).resolve().parent
ray = runpy.run_path(str(HERE / "ray-audit.py"))
DTM = "NAC_DTM_APOLLO11_E008N0234.IMG"
CONF = "NAC_DTM_APOLLO11_CONF.IMG"
README = "NAC_DTM_APOLLO11_README.TXT"
SHA256 = {
    DTM: "cfdd25a32cabc3ef6306269a59b7d466c09fbd7b83f6b9dfdb7ee24df78eee44",
    CONF: "463a2e30192b784ff41f12ace7bf6d5985fcdcfb1a66dc65b00f1718ee36ba9c",
    README: "175d0fe1dc363d733c4e5dcbc44b8e0f2aae21a9172e9725a853f0e021a6925d",
}
ORIGIN = (0.67416, 23.47314)  # Moon Twin scene station, degrees N, E
# The two attached PDS3 labels give offsets from the first pixel centre.
RESOLUTION = 15161.67521207  # pixels per degree
SCALE = 2.0000000000006  # m per pixel


def raster(path, dtype, sample_type):
    """Read only these pinned, single-band PDS3 fixed-record products."""
    with path.open("rb") as file:
        header = file.read(6000).decode("ascii")
    fields = dict(re.findall(r"^\s*([\w^]+)\s*=\s*(\S+)", header, re.M))
    record = int(fields["RECORD_BYTES"])
    offset = (int(fields["^IMAGE"]) - 1) * record
    shape = (int(fields["LINES"]), int(fields["LINE_SAMPLES"]))
    if (fields["PRODUCT_ID"] != path.stem or fields["SAMPLE_TYPE"] != sample_type
            or fields["BANDS"] != "1" or int(fields["SAMPLE_BITS"]) != np.dtype(dtype).itemsize * 8
            or record != shape[1] * np.dtype(dtype).itemsize
            or offset + shape[0] * record != path.stat().st_size):
        raise ValueError(f"Unexpected PDS3 image layout in {path}")
    return fields, np.memmap(path, dtype=dtype, mode="r", shape=shape, offset=offset)


def check_projection(a, b):
    keys = ("START_TIME STOP_TIME PRODUCT_VERSION_ID LINES LINE_SAMPLES MAP_PROJECTION_TYPE "
            "MAP_PROJECTION_ROTATION A_AXIS_RADIUS B_AXIS_RADIUS C_AXIS_RADIUS "
            "POSITIVE_LONGITUDE_DIRECTION PROJECTION_LATITUDE_TYPE CENTER_LATITUDE "
            "CENTER_LONGITUDE MAP_SCALE MAP_RESOLUTION LINE_PROJECTION_OFFSET "
            "SAMPLE_PROJECTION_OFFSET").split()
    if any(a[k] != b[k] for k in keys):
        raise ValueError("DTM and confidence pixels are misaligned")
    expected = {"MAP_PROJECTION_TYPE": "EQUIRECTANGULAR", "POSITIVE_LONGITUDE_DIRECTION": "EAST",
                "CENTER_LATITUDE": "1.0", "CENTER_LONGITUDE": "180.0",
                "MAP_RESOLUTION": str(RESOLUTION), "MAP_SCALE": str(SCALE),
                "LINE_PROJECTION_OFFSET": "18747.5", "SAMPLE_PROJECTION_OFFSET": "2374376.5"}
    if any(a[k] != v for k, v in expected.items()):
        raise ValueError("Projection differs from the reconstruction")


def project(east, north):
    """Fractional native row and column, zero based, positive south and east."""
    lat, lon = ORIGIN
    line = 18747.5 - lat * RESOLUTION - north / SCALE
    sample = 2374376.5 + cos(radians(1)) * (
        (lon - 180) * RESOLUTION + east / (SCALE * cos(radians(lat))))
    return line, sample


def regrid(z, q, shift=0.0, dr=0, dc=0):
    """Bilinear heights, centre subtraction, centimetre quantization.

    shift acts on native flagged elevations before interpolation. Never
    interpolate categorical codes. dr and dc are registration controls.
    """
    r, c = np.indices((257, 257))
    line, sample = project(2 * (c - 128), 2 * (128 - r))
    i, j = np.floor(line).astype(int), np.floor(sample).astype(int)
    u, v = sample - j, line - i
    h = np.zeros_like(u)
    for di, wy in enumerate([1 - v, v]):
        for dj, wx in enumerate([1 - u, u]):
            ix = (i + di + dr, j + dj + dc)
            values = z[ix].astype(float)
            if np.any(~np.isfinite(values) | (np.abs(values) > 1e30)) or np.any(q[ix] == 0):
                raise ValueError("Invalid source in the close survey")
            h += wx * wy * (values + shift * (q[ix] == 3))
    return np.rint(100 * (h - h[128, 128])).astype("<i2")


def support(east, north):
    """Nonzero native support through both bilinear interpolation stages."""
    if max(abs(east), abs(north)) > 256:
        raise ValueError("Outside close survey")
    pixels = set()
    for x in {floor(east / 2), ceil(east / 2)}:
        for y in {floor(north / 2), ceil(north / 2)}:
            r, c = project(2 * x, 2 * y)
            pixels.update((i, j) for i in {floor(r), ceil(r)} for j in {floor(c), ceil(c)})
    return pixels


def corridor(a, b):
    """Inside each crossed cell the positive support is constant."""
    cuts = ray["knots"](a, b, "bilinear")
    midpoints = (cuts[:-1] + cuts[1:]) / 2
    en = a + midpoints[:, None] * np.subtract(b, a)
    return set.union(*(support(*p) for p in en))


def histogram(q, pixels):
    counts = Counter(int(q[p]) for p in pixels)
    return {str(k): counts[k] for k in sorted(counts)}


def contact_support(a, b, hit, method):
    """The sampled contact interpolates two neighbouring clearance values."""
    if method == "bilinear":
        return support(*hit)
    span = np.subtract(b, a)
    n = max(int(np.linalg.norm(span)), 8)
    j = floor(n * (hit[0] - a[0]) / span[0])  # Every guided ray heads east.
    return support(*(a + span * j / n)) | support(*(a + span * (j + 1) / n))


def results(q, paths, shifted):
    out = {}
    for row in paths:
        a, b = row["rover_en_m"], row["relay_en_m"]
        entry = out.setdefault(row["stop"], {
            "rover": histogram(q, support(*a)), "path": histogram(q, corridor(a, b)),
        })
        tip = row["tip_m"]
        record = {}
        for method in ("sampled", "bilinear"):
            state = row["methods"][method]
            hit = state["first_hit_en_m"]
            pixels = contact_support(a, b, hit, method) if hit else set()
            record[method] = {
                "minimum": histogram(q, support(*state["minimum_en_m"])),
                "first_hit": histogram(q, pixels) if hit else None,
                "first_hit_code3_rc0": sorted(p for p in pixels if q[p] == 3),
            }
        record["bilinear_shifted"] = {
            str(shift): ray["path"](grid, a, b, tip, "bilinear") for shift, grid in shifted.items()
        }
        entry[str(tip)] = record
    return out


def audit(grid_path, directory):
    for name, digest in SHA256.items():
        with (directory / name).open("rb") as file:
            if hashlib.file_digest(file, "sha256").hexdigest() != digest:
                raise ValueError(f"Unexpected SHA-256 for {name}")
    a, z = raster(directory / DTM, "<f4", "PC_REAL")
    b, q = raster(directory / CONF, "u1", "MSB_UNSIGNED_INTEGER")
    check_projection(a, b)
    grid = ray["course"].load(grid_path)
    if regrid(z, q).tobytes() != grid_path.read_bytes():
        raise ValueError("Reconstructed DTM differs from the Moon Twin grid")
    reference = json.loads((HERE / "ray-audit.json").read_text())
    if reference["grid_sha256"] != ray["course"].GRID_SHA256:
        raise ValueError("Different survey in ray audit")
    shifted = {m: regrid(z, q, shift=m) * .01 for m in (-1, 1)}
    return {
        "pds_directory": "https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/"
                         "LROLRC_2001/DATA/SDP/NAC_DTM/APOLLO11/",
        "pds_sha256": SHA256, "grid_sha256": reference["grid_sha256"],
        "centre_rc_zero_based": [round(x, 8) for x in project(0, 0)],
        "posts_reproduced": grid.size,
        "changed_posts_one_pixel_control": {
            direction: int(np.count_nonzero(regrid(z, q, dr=dr, dc=dc) * .01 != grid))
            for direction, dr, dc in [("east", 0, 1), ("south", 1, 0)]
        },
        "counts": "Distinct native pixels by categorical code, shared zero separate. See ray-audit.json for positions.",
        "stress": "bilinear_shifted keys give metres added to every code 3 native height.",
        "shared_zero": histogram(q, support(0, 0)),
        "relay": histogram(q, support(*ray["RELAY"])),
        "paths": results(q, reference["paths"], shifted),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("grid", type=Path)
    parser.add_argument("pds_directory", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = json.dumps(audit(args.grid, args.pds_directory), indent=2, allow_nan=False) + "\n"
    if args.check:
        if output != Path(__file__).with_suffix(".json").read_text():
            raise SystemExit("Confidence audit differs from reference")
        print("Reproduced 66,049 posts, six confidence profiles and code 3 sensitivity")
    else:
        print(output, end="")
