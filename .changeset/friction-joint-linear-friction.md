---
"planck": patch
---

`FrictionJoint` now applies its linear friction in the same step. Before, a body never came to rest and kept moving back and forth, and there was no linear friction with `warmStarting: false`.
