"""Offline checks for the single-source envelope in ../confidence.md."""
import json
from pathlib import Path
import unittest

import numpy as np

import pixel_sensitivity as audit


class PixelSensitivityTests(unittest.TestCase):
    def test_support_and_fixed_endpoints(self):
        weights = audit.post_weights((8466, 1414))
        self.assertEqual(np.argwhere(weights > 0).tolist(),
                         [[67, 13], [67, 14], [68, 13], [68, 14]])
        for point in [(0, 0), audit.START, audit.END]:
            for pixel in audit.confidence.support(*point):
                with self.assertRaisesRegex(ValueError, "datum or a ray endpoint"):
                    audit.post_weights(pixel)

    def test_against_synthetic_native_regridding(self):
        # Exercise both signs with a fractional baseline before rounding.
        pixel = (8466, 1414)
        weights = audit.post_weights(pixel)
        z = np.zeros((8700, 1700), dtype=np.float32)
        z[pixel] = 0.317
        flags = np.full(z.shape, 13, dtype=np.uint8)
        flags[pixel] = 3
        base = audit.confidence.regrid(z, flags)
        for shift in (-1, 1):
            lo, hi = audit.bounds_cm(weights, shift)
            actual = audit.confidence.regrid(z, flags, shift) - base
            self.assertTrue(np.all((lo <= actual) & (actual <= hi)))
            self.assertEqual(np.count_nonzero(actual), 4)

    def test_nearest_even_boundary(self):
        self.assertEqual(np.rint(1.5) - np.rint(0.5), 2)
        with self.assertRaisesRegex(ValueError, "integer"):
            audit.bounds_cm(np.array([0, 0.01]), 1)
        weights = audit.post_weights((8466, 1414))
        lo, hi = audit.bounds_cm(weights, -1)
        for residual in [-0.5, 0, 0.5]:
            change = np.rint(residual - 100 * weights) - np.rint(residual)
            self.assertTrue(np.all((lo <= change) & (change <= hi)))

    def test_recorded_envelopes_exclude_collective_shifts(self):
        result = json.loads(Path(audit.__file__).with_suffix(".json").read_text())
        self.assertAlmostEqual(result["weight_at_nominal_hit"], 0.376787, places=6)
        for shift, cases in result["native_shift_m"].items():
            low = cases["single_pixel_upper_terrain"]["hit_shift_along_path_m"]
            high = cases["single_pixel_lower_terrain"]["hit_shift_along_path_m"]
            collective = cases["all_code3_from_confidence"]["hit_shift_along_path_m"]
            self.assertLess(low, high)
            self.assertTrue(collective < low < high < 0 if shift == "1"
                            else 0 < low < high < collective)
            for record in cases.values():
                self.assertEqual(record["minimum_en_m"], [-184, 121.95])
                self.assertEqual(record["clearance_m"], -4.480891)
                east = record["hit_east_of_rover_m"] - result["nominal"]["hit_east_of_rover_m"]
                self.assertAlmostEqual(east * np.hypot(320, 12) / 320,
                                       record["hit_shift_along_path_m"], delta=2e-6)


if __name__ == "__main__":
    unittest.main()
