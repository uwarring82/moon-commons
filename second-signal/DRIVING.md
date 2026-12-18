# Trial 02 · Why does the rover take longer to stop downhill?

Release the drive control at the same speed on the same stretch of hillside. Gravity helps the brake going uphill and works against it going downhill. Reduce grip and try again. The hill stays the same.

## What changes between runs?

The [Moon Twin transect](../first-signal/MODEL.md) supplies the heights for both settings. The orbital survey provides no local traction measurement. The [driving model](drive.js) uses two assumed limits on longitudinal force, expressed as fractions of the normal load.

| Grip | Drive | Brake | Stop downhill | Stop uphill |
| --- | ---: | ---: | ---: | ---: |
| Standard | 0.65 | 0.85 | 4.08 m | 2.86 m |
| Reduced | 0.46 | 0.60 | 6.43 m | 3.83 m |

Each calculation starts at 220 m west of Eagle with horizontal speed 3 m/s, travelling west or east. Distances are horizontal. The standard fractions and 4 m/s horizontal limit come from Trial 01. The reduced setting lowers both forces by about 30% to make braking differences visible while retaining sufficient force to climb and stop on the whole course. Changing grip leaves the mast and line-of-sight calculation untouched.

## Calculation

Use constant lunar gravity 1.62 m/s². The [JPL satellite parameters](https://ssd.jpl.nasa.gov/sats/phys_par/) for the Moon give GM = 4902.800 km³/s² and mean radius 1737.4 km, hence GM/R² ≈ 1.6242 m/s². This spherical approximation omits local gravity variations.

West is positive. For grade *s*, divide the difference in height between points 1.25 m ahead and behind in the westward direction by 2.5 m. This matches the illustrated chassis pitch. Trial 01 estimated driving grade over 1 m. Over a step of at most 1/60 s, approximate the ground as a plane at angle θ = arctan(*s*). A signed force fraction *u* gives along-slope acceleration *g*(*u* cos θ − sin θ). Its horizontal component is *g*(*u* − *s*)/(1 + *s*²).

Holding a direction applies drive force in that direction. Releasing it applies the brake against motion until the rover stops. Integrate with constant acceleration until the step ends or the velocity reaches zero under braking or ±4 m/s under drive. Hold that velocity for the rest of the step. The parking brake holds on this course. Track ends are hard stops. Instant parking during interface actions is a convenience outside this calculation.

Guided driving uses the same force limits and reserves enough distance to brake. The course grade stays within [−0.25, 0.025]. With brake fraction *B*, a conservative available deceleration is *b* = *g*(*B* − *q*)/(1 + 0.25²), using *q* = 0.25 westbound and 0.025 eastbound. For remaining distance *d* and speed *v* towards a marker, the guide chooses the largest reachable end speed *w* satisfying

```text
(v + w) Δt / 2 + w² / (2b) ≤ d.
```

This reserves braking distance even if the slope changes. On the final step it stops at the marker. It uses full braking if travelling away or already too fast for that reserve.

The model omits suspension dynamics, changes in normal force due to terrain curvature, wheel slip, sinkage, battery use and unresolved bumps. The numbers describe a game experiment. They cannot establish vehicle performance at Apollo 11.

## Reproduce

From the repository root run `node --test second-signal/drive.test.cjs`. The [tests](drive.test.cjs) check grade bounds at all slope breakpoints, acceleration, in-step stopping, force and speed limits, endpoints and guided arrivals. The table uses 60 steps per simulated second. Repeating at 240 changes all four stopping distances by less than 1 mm. That comparison measures integration sensitivity only.
