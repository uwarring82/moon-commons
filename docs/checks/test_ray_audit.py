"""Analytic and synthetic fixtures, independent of Apollo 11 survey values."""
from pathlib import Path
import runpy
from types import SimpleNamespace
import unittest

import numpy as np

audit = SimpleNamespace(**runpy.run_path(str(Path(__file__).with_name("ray-audit.py"))))


class RayTests(unittest.TestCase):
    def setUp(self):
        self.bed = np.zeros((257, 257))
        self.radius = audit.course.MOON_RADIUS_M

    def test_axes_edges_and_bounds(self):
        self.bed[0, 0] = 4
        self.bed[-1, -1] = -2
        for method in audit.METHODS:
            self.assertEqual(audit.surface(self.bed, -256, 256, method), 4)
            self.assertEqual(audit.surface(self.bed, 256, -256, method), -2)
            with self.assertRaises(ValueError):
                audit.surface(self.bed, -256.01, 0, method)

    def test_bulge_and_cancellation_of_common_offset_and_tilt(self):
        east = np.arange(-256, 257, 2)
        north = -east[:, None]
        plane = 7 + 0.07 * east - 0.03 * north
        # A 300 m path at 3 m above a tilted plane, minimum at midpoint.
        for method in audit.METHODS:
            result = audit.path(plane, (-90, 120), (90, -120), 3, method)
            self.assertAlmostEqual(result["clearance_m"], 3 - 300**2 / (8 * self.radius), places=6)
            self.assertEqual(result["minimum_en_m"], [0, 0])
            self.assertIsNone(result["first_hit_en_m"])

    def test_diagonal_orientation_and_continuous_interior_minimum(self):
        # Ray follows SW to NE across a saddle. The other two corners are high.
        self.bed[128, 129] = self.bed[127, 128] = 5
        for method, peak in (("SW-NE", 0), ("NW-SE", 5), ("bilinear", 2.5)):
            result = audit.path(self.bed, (0, 0), (2, 2), 3, method)
            self.assertEqual(result["minimum_en_m"], [1, 1])
            self.assertAlmostEqual(result["clearance_m"], 3 - peak - 1 / self.radius, places=6)
            self.assertEqual(result["first_hit_en_m"] is None, peak < 3)

    def test_both_intersections_inside_one_sample_interval(self):
        self.bed[128, 129] = self.bed[127, 128] = 4.39
        sampled = audit.path(self.bed, (0, 0), (2, 2), 1.5, "sampled")
        curve = audit.path(self.bed, (0, 0), (2, 2), 1.5, "bilinear")
        # Gap as a polynomial of fractional distance along the diagonal.
        a = 2 * 4.39 + 4 / self.radius
        t1, t2 = sorted(np.roots([a, 1.5 - a, 1.5]))
        self.assertTrue(3/8 < t1 < t2 < 4/8)
        self.assertGreater(sampled["clearance_m"], 0)
        self.assertLess(curve["clearance_m"], 0)
        np.testing.assert_allclose(curve["first_hit_en_m"], [2*t1, 2*t1], atol=5e-7)
        np.testing.assert_allclose(curve["minimum_en_m"], [t1+t2, t1+t2], atol=5e-7)

    def test_first_hit_precedes_deeper_obstruction_in_both_directions(self):
        self.bed[128, [126, 128, 130]] = [4, 6, 4]
        for direction in (1, -1):
            start, end = (-6*direction, 0), (6*direction, 0)
            for method in audit.METHODS:
                result = audit.path(self.bed, start, end, 3, method)
                self.assertEqual(result["minimum_en_m"], [0, 0])
                self.assertAlmostEqual(result["first_hit_en_m"][0], -4.5*direction, places=4)

    def test_endpoint_distinction(self):
        for method in audit.METHODS:
            result = audit.path(self.bed, (0, 0), (20, 0), 1.5, method)
            self.assertEqual(result["minimum_en_m"], [1 if method == "sampled" else 0, 0])


if __name__ == "__main__":
    unittest.main()
