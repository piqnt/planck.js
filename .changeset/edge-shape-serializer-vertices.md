---
"planck": patch
---

Serializing a world now keeps an `EdgeShape`'s prev and next vertices. They were written to the JSON but dropped when loading it back, so a restored edge lost its smooth collision connectivity.
