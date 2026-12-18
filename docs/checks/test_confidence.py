"""Offline geometry, synthetic raster and reference checks. See ../confidence.md."""
import json
from pathlib import Path
import runpy
from types import SimpleNamespace
import unittest

import numpy as np

HERE = Path(__file__).resolve().parent
audit = SimpleNamespace(**runpy.run_path(str(HERE / "confidence.py")))


class ConfidenceTests(unittest.TestCase):
    def test_registration_origin_direction_and_positive_support(self):
        r, c = audit.project(0, 0)
        self.assertAlmostEqual(r, 8526.10503903)
        self.assertAlmostEqual(c, 1528.53800339)
        self.assertAlmostEqual(audit.project(0, 2)[0] - r, -1)
        self.assertAlmostEqual(audit.project(2, 0)[1] - c, 0.999916912)
        self.assertEqual(audit.support(-236, 120), {(i, j) for i in [8466, 8467]
                                                     for j in [1410, 1411]})
        self.assertEqual(len(audit.support(1, 0)), 6)
        self.assertEqual(len(audit.support(1, 1)), 9)
        with self.assertRaises(ValueError):
            audit.support(257, 0)

    def test_projection_mismatch(self):
        a = dict.fromkeys(("START_TIME", "STOP_TIME"), "2011")
        with self.assertRaisesRegex(ValueError, "misaligned"):
            audit.check_projection(a, dict(a, STOP_TIME="2012"))

    def test_regrid_plane_and_single_flag(self):
        rows = np.arange(8700, dtype=float)[:, None]
        z = np.broadcast_to(rows, (8700, 1700))
        q = np.broadcast_to(np.uint8(13), z.shape).copy()
        q[8466, 1414] = 3
        plane = audit.regrid(z, q)
        self.assertEqual(plane[68, 10], -6000)
        self.assertEqual(plane[128, 128], 0)
        changed = audit.regrid(z, q, shift=1) - plane
        # A single flagged source influences four posts, weighted separately.
        self.assertEqual(np.count_nonzero(changed), 4)
        self.assertGreater(changed[68, 14], 0)
        self.assertLess(changed[68, 14], 100)
        q[8466, 1414] = 0
        with self.assertRaisesRegex(ValueError, "Invalid source"):
            audit.regrid(z, q)

    def test_geometry_matches_recorded_counts_without_source_download(self):
        expected = json.loads((HERE / "confidence.json").read_text())
        ref = json.loads((HERE / "ray-audit.json").read_text())
        self.assertEqual(expected["grid_sha256"], ref["grid_sha256"])
        self.assertEqual(expected["pds_sha256"], audit.SHA256)
        self.assertEqual(expected["shared_zero"], {"3": 4})
        for row in ref["paths"]:
            a, b = row["rover_en_m"], row["relay_en_m"]
            path = audit.corridor(a, b)
            entry = expected["paths"][row["stop"]]
            self.assertEqual(len(path), sum(entry["path"].values()))
            self.assertTrue(audit.support(*a) | audit.support(*b) <= path)
            entry = entry[str(row["tip_m"])]
            for method in ("sampled", "bilinear"):
                state = row["methods"][method]
                pixels = audit.support(*state["minimum_en_m"])
                self.assertEqual(len(pixels), sum(entry[method]["minimum"].values()))
                self.assertTrue(pixels <= path)
                self.assertNotIn("3", entry[method]["minimum"])
                hit = state["first_hit_en_m"]
                if hit:
                    pixels = audit.contact_support(a, b, hit, method)
                    self.assertTrue(pixels <= path)
                    self.assertEqual(len(pixels), sum(entry[method]["first_hit"].values()))
                    flags = entry[method]["first_hit_code3_rc0"]
                    self.assertTrue(all(tuple(p) in pixels for p in flags))
                    self.assertEqual(len(flags), entry[method]["first_hit"].get("3", 0))
                else:
                    self.assertIsNone(entry[method]["first_hit"])
            for stress in entry["bilinear_shifted"].values():
                self.assertEqual(stress["clearance_m"] > 0, state["clearance_m"] > 0)


if __name__ == "__main__":
    unittest.main()
