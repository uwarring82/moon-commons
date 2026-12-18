# Departure window · Trial 06

[Moon Commons](../README.md) · [Launch evidence](LAUNCH.md) · [Flight design](../docs/flight.md) · [Handoff](../docs/handoff-2026-12-18-orbits.md)

**When does a flight to the Moon leave Earth orbit?** Follow Apollo 11 or Apollo 17 from Florida. Watch the climb, count the turns and catch the restart. Then see where the Moon will be when the spacecraft arrives. Would a few metres per second at midcourse make a visible difference?

**Kurs zum Mond** · Wähle **DE**. Vergleiche die Neigung und die Höhe beider Parkbahnen. Wo zündet die dritte Stufe zum zweiten Mal? Fliege anschließend mit und ohne Kurskorrektur zum Mond.

## Play online or offline

Open [Trial 06 on GitHub Pages](https://uwarring82.github.io/moon-commons/sixth-signal/). The [project homepage](https://uwarring82.github.io/moon-commons/) also opens this trial for the current release. Choose **Trial 06** at the top to open any earlier game in its own tab. See the [release record and staging commands](../docs/handoff-2026-12-18-pages-06.md).

Open [index.html](index.html) in a checkout. To take a single file to the exhibition, run the following command at the repository root and open its output in a browser.

```sh
python3 sixth-signal/pack.py > Departure-window.html
```

All calculations, artwork and controls run offline. Only the links to sources and earlier games require a connection. Choosing a mission starts it again at range zero. There is no storage, telemetry or account. The existing [Trial 05](https://uwarring82.github.io/moon-commons/fifth-signal/) remains independently playable with its original checkpoints.

- Choose **Launch**. The flight tour varies between 36× during the departure burn and 14,400× during long coasts. Switch to 1× at any point. Pause, jump between events or move the slider within a leg. Seconds on the clock are truncated. Closing the tab ends the run.
- Choose **Side view** to look along the line of nodes. Switch missions to compare inclination. The orbit projects across the disk in this view. **Orbit** looks down on the parking plane and includes a graph of height over time. **Auto view** changes scale twice as the mission progresses.
- **Transfer** shows the Moon's motion and arrival marker. At the correction decision the clock stops. **Apply correction** follows the fitted path. **Skip correction** removes only that impulse. Compare both in the Moon frame during the final hour. The score is the three-dimensional separation from the fitted target at the planned braking time. The replay ends at ignition, before lunar capture.
- Use touch, Tab and Enter, or the arrow keys on the slider. On a standard controller use the D-pad and the bottom button for local buttons, the right stick for scrolling and the right button to dismiss the trial list. Links and the slider need touch, a pointer or a keyboard. A text-only run works without the canvas.

## What the visitor sees

The [launch reconstruction](LAUNCH.md) starts with reported positions, inertial speeds and directions, uses a gravity model during parking and interpolates each powered departure over its measured duration. Apollo 11 reaches the restart point after about 1.73 revolutions from insertion, Apollo 17 after 2.06. The counter estimates turns from elapsed time divided by the insertion period. The near-Earth altitude graph changes its vertical range between ascent, parking and departure. The changing readout is height above the local ellipsoid. The reference parking heights use the historical sphere.

All four spatial views use orthographic projection and equal distance scales on both axes within a view. Distances along the line of sight are hidden. The ship is a direction marker. The disks use illustrative art from Trial 05 with fixed lighting. Do not locate Florida on that texture. Read the calculated coordinates below the spacecraft instead. Earth gravity uses an oblate model while the disk uses the equatorial radius. The live speed and height change from Earth-relative to Moon-relative together at the final hour. The change of reference body can cause a step in the readout.

## Reconstructing the coast

**A-06.1** uses kilometres, seconds and an Earth-centred inertial approximation with axes frozen at range zero for each launch. [Sky samples](sky.js) come from [this generator](sky.mjs) and the [pinned Moon Twin build of Astronomy Engine 2.1.19](https://github.com/uwarring82/moon-twin/blob/fe359da06f908c9222ec32c2ecd5d74619ecaa5b/explorer/vendor/astronomy-2.1.19.mjs). Rotate the lunar and solar vectors into these axes, sample every three hours and use local four-point interpolation. Treat the GMT epochs as the astronomy library's UTC input, without a separate UT1 correction. The lunar direction at arrival uses the library's lunar pole and prime meridian. Approximate the reports' landing-site reference radii by a [1,737.4 km sphere](https://ssd.jpl.nasa.gov/sats/phys_par/). The target therefore carries a datum uncertainty.

[Coast integration](coast.js) starts at the reported injection state ten seconds after cutoff. It uses Earth gravity with [J₂](https://ilrs.gsfc.nasa.gov/lw16/docs/presentations/sci_7_Cheng.pdf#page=2) and the differential acceleration of the Moon and Sun. For each of these bodies at geocentric position **b**, add μ[(**b** − **r**)/|**b** − **r**|³ − **b**/|**b**|³] to the spacecraft acceleration. Gravitational parameters come from [JPL](https://ssd.jpl.nasa.gov/astro_par.html). Fourth-order Runge–Kutta uses 10 s steps within 25,000 km of Earth or 12,000 km of the Moon and 120 s otherwise. Integrate exactly to each event boundary. Cache the resulting states before playing that arc and interpolate position and velocity with cubic Hermite segments. Velocity readouts at the impulses use the incoming state.

[The fit](fit.cjs) adjusts three velocity components at each of two fixed epochs by finite-difference differential correction. An effective change at Apollo 11's separation manoeuvre or Apollo 17's ejection targets the reported Earth-relative position at midcourse. A second impulse there targets the reported Moon-relative position at lunar orbit insertion ignition. These changes absorb unmodelled manoeuvres, timing, frame, ephemeris and gravity errors. The model omits detailed propulsion, attitude, radiation pressure, lunar harmonics, navigation uncertainty and terrain. No claim of guidance accuracy is intended.

| Input or result | Apollo 11 | Apollo 17 |
| --- | ---: | ---: |
| First effective change, elapsed | 04:40:01.72 | 04:45:02.30 |
| Midcourse correction, elapsed | 26:44:58.64 | 35:29:59.91 |
| Earth latitude, east longitude, height in nmi | 5.99°, −11.16°, 109475.3 | −17.04°, −22.82°, 128217.7 |
| Lunar braking, elapsed | 75:49:50.37 | 86:14:22.60 |
| Lunar latitude, east longitude, height in nmi | −1.57°, −169.58°, 86.7 | −11.33°, 177.38°, 76.8 |
| Fitted changes in speed vector, m/s | 6.11 and 6.16 | 0.55 and 3.16 |
| Reported midcourse change, m/s | 6.37 | 3.20 |
| Simulated offset if correction skipped, km | 1,618 | 636 |

Use the [Apollo 11 Mission Report, Tables 7-I and 7-II](https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A11_MissionReport.pdf#page=116), [Apollo 17 Mission Report, Tables 3-III and 3-IV](https://ntrs.nasa.gov/api/citations/19730015117/downloads/19730015117.pdf#page=22) and the mission-specific phases in [NASA SP-4029](https://www.nasa.gov/wp-content/uploads/2023/04/sp-4029.pdf). Use decimal degrees and interpret Earth geodetic latitudes here as the surface point on a radial line. This interpretation recovers the reported latitudes at two other events within 0.005°. The [Apollo 17 timeline](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_17i_Timeline.htm) pairs the elapsed braking time with 19:47:22 GMT on 10 December. The separately reported 2 h 40 min clock advance is already accounted for when matching these elapsed times to GMT.

## What the checks establish

Arrival position is a constraint of the fit. Compare the incoming velocity and flight-path angle, which were withheld. These are internal consistency checks using related historical records. They do not measure error everywhere along the flight.

| At lunar braking | Apollo 11 | Apollo 17 |
| --- | ---: | ---: |
| Reported lunar speed, m/s | 2514.60 | 2471.99 |
| Calculated lunar speed, m/s | 2514.92 | 2472.15 |
| Reported flight-path angle | −9.99° | −9.90° |
| Calculated flight-path angle | −10.002° | −9.906° |

[Coast tests](coast.test.cjs) also check earlier separation data and the Apollo 17 instrument door jettison. Halving the time step moves the four endpoints by less than 23 m with impulses held fixed. This is a numerical convergence check. The input errors can be much larger.

**The alternative is sensitive to rounding.** Move only the Apollo 17 midcourse longitude by ±0.005°, half a unit of the last printed decimal. Refit the first impulse and omit the second. One calculation crosses the mean sphere before the stop. The other gives about 77 km of height there, compared with 24 km for the printed value. This experiment cannot decide whether an actual uncorrected flight would have struck the Moon.

Run the following checks with Node 24 and the pinned Moon Twin checkout at the path shown. The [clock](timeline.test.cjs) and [browser checks](browser.test.cjs) cover event order, the decision gate and both approaches. See the [handoff](../docs/handoff-2026-12-18-orbits.md) for browser setup.

```sh
node sixth-signal/sky.mjs ../moon-twin --check
node sixth-signal/fit.cjs
node --test sixth-signal/launch.test.cjs sixth-signal/coast.test.cjs sixth-signal/timeline.test.cjs
```

The trial includes selected factual values and original calculations. No scanned tables, NASA media or external runtime libraries are bundled. The generator uses Don Cross's MIT-licensed Astronomy Engine through the existing pinned checkout. Project licensing remains open under [D-16](../docs/decisions.md).
