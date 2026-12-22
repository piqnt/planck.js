---
"planck": patch
---

Serializing a world now keeps each body's `linearDamping`, `angularDamping`, `gravityScale`, `allowSleep` and `active` settings. Before, they were dropped from the JSON and a restored body fell back to the defaults.
