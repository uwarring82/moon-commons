# Two departures from Florida

[Trial 06](README.md) · [Calculation](launch.js) · [Checks](launch.test.cjs) · Sources checked 18 December 2026

A launch already has eastward speed because the pad turns with Earth. Both flights then spent hours circling the planet. Apollo 11 headed north of east and Apollo 17 south of east. The reconstructed restart points lie over the Pacific and the Caribbean respectively. Each upper stage accelerated for nearly six minutes while gravity continued to bend the flight path.

| Reported quantity | Apollo 11 | Apollo 17 |
| --- | ---: | ---: |
| Range zero, GMT | 16 July 1969 13:32 | 7 December 1972 05:33 |
| Earth orbit insertion, elapsed seconds | 709.33 | 712.65 |
| Parking perigee to apogee, km | 183.16–185.94 | 166.68–167.24 |
| Inclination to the equator | 32.521° | 28.526° |
| Period at insertion, min | 88.18 | 87.83 |
| S-IVB restart, elapsed seconds | 9856.20 | 11556.60 |
| S-IVB cutoff, elapsed seconds | 10203.03 | 11907.64 |
| Translunar injection reference time, elapsed seconds | 10213.03 | 11917.64 |
| Inertial speed there, km/s | 10.8343 | 10.8373 |
| Flight path above the local horizontal | 7.367° | 7.379° |

**Two altitude conventions matter.** The parking limits are the instantaneous orbital elements at insertion relative to a sphere of radius 3443.934 nautical miles. The flight tables give local altitudes above an oblate Earth. Height at insertion can exceed the quoted apogee on these different references. Perturbations subsequently change the orbit itself. Integrated angles from insertion to restart amount to about 1.73 and 2.06 turns, respectively.

## Inputs and reconstruction

Historical inputs come from Richard W. Orloff, [NASA SP-4029](https://www.nasa.gov/wp-content/uploads/2023/04/sp-4029.pdf), the two missions’ Ascent Phase, Earth Orbit Phase and Timeline tables, [Earth Orbit Data](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-21_Earth_Orbit_Data.htm) and [Translunar Injection](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-24_Translunar_Injection.htm). Insertion follows the comparative table, including Apollo 11 longitude −52.6941°. The individual ascent table gives −52.6491°, inconsistent with the preceding ten seconds of eastward travel. Apollo 17's individual restart speed of 22,589.4 ft/s is also inconsistent with motion in a nearly circular orbit. We compute the speed at restart. One nautical mile is 1.852 km and one foot is 0.0003048 km.

**Frame.** Freeze the true equator and equinox at range zero. Add Greenwich apparent sidereal time at that epoch and Earth rotation at 7.292115 × 10⁻⁵ rad/s to the east longitude. The Greenwich angles use `15 * SiderealTime(date)` in the same pinned Astronomy Engine as [the sky samples](sky.mjs). Approximate local radius by adding altitude radially to the ellipsoid at geocentric latitude. Apply the reported space-fixed speed along the heading east of north and flight-path angle above the geocentric horizon. A modern ellipsoid replaces the historical Earth model. Constants follow the [NASA Earth Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html), [WGS 84](https://earth-info.nga.mil/?action=wgs84&dir=wgs84) and [JPL DE440](https://ssd.jpl.nasa.gov/astro_par.html).

**Ascent.** Fit Cartesian Hermite curves to the reported positions and velocities at liftoff, peak dynamic pressure, first stage outboard cutoff, second stage centre and outboard cutoff, third stage first cutoff and insertion. Extrapolate the liftoff state backwards 0.63 s to range zero. A quartic term on the first rising segment preserves both endpoints and assumes initial radial acceleration of 2 m/s². Between anchors velocity is the derivative of the curve. Engine thrust, staging transients, drag and winds are unresolved.

**Parking.** Integrate Earth gravity with the leading oblateness term J₂ using fourth-order Runge–Kutta and steps of at most 10 s. [Apollo 11 Mission Report, §§7.2–7.3 and Table 7-II](https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A11_MissionReport.pdf#page=109) describes hydrogen venting and the restart conditions. Approximate residual acceleration along velocity by a linear fall from 1.9 to 0.1 times its mean until restart preparation, 578 s before ignition in both timelines. Choose means of 0.88 and 0.61 mm/s² respectively to reproduce the reported restart heights of 105.8 and 96.417 nautical miles within 50 m. This calibration also absorbs model errors. Neither the taper nor the accelerations are measured vent histories.

**Departure.** Integrate backwards for 10 s from the published injection vector to estimate engine cutoff, treating tailoff as free fall. Connect restart and cutoff states by cubic Hermite interpolation. This approximates a finite burn without reconstructing the guidance program. Position and velocity are continuous. Acceleration can change at interpolation boundaries.

## What the tests establish

Run `node --test sixth-signal/launch.test.cjs` from the repository root. Reconstruct the two-body elements from the insertion vectors. Both periods agree within 0.4 s, the apsis heights within 0.2 km and inclinations within 0.001°. The Mach 1 samples withheld from the ascent fit agree in height within 120 m and speed within 6 m/s. These are spot checks from related source material.

For Apollo 11, [NASA-CR-102306](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-48_Bibliography.htm) ([scan, Tables B-II and B-VI](https://www.aulis.com/PDF/SaturnV1969.pdf#page=140)) gives vectors in another inertial basis. Compare radii and speed magnitudes directly. At 300 s the radius error is 4.0 km. At seven samples from restart through injection, the largest absolute radius and speed differences are under 1 km and 22 m/s respectively. These comparisons cannot detect a rotated track. The separate longitude check at Apollo 11 restart agrees within 0.02°. Apollo 17 has no comparable vector audit here. Sample residuals do not bound errors between samples.
