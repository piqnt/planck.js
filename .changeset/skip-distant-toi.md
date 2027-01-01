---
"planck": patch
---

Skip the time of impact calculation for contacts whose swept shapes are too far apart to meet in the step. This makes worlds with small bodies faster, without changing the simulation.

`World.shiftOrigin()` now also shifts the AABBs returned by `Fixture.getAABB()`.
