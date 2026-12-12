---
"planck": patch
---

`Body` now keeps the angle given to `createBody()`, `setTransform()` and `setAngle()`, like Box2D. Before, it was wrapped to [-pi, pi], so `setPosition()` on a body that turned more than half a turn changed its angle by 2 pi, and the angle of its revolute joints.
