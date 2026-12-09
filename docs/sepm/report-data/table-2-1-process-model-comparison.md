# Table 2.1: Software Process Model Comparison

| Process Model | Requirements Flexibility | Early Delivery | Risk Control | Overhead | Suitability for 24CS51 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Waterfall Model | Very Low | No (only at end) | Low (late integration) | High | Poor — UI/booking feedback delayed |
| Incremental Model (Selected) | High across releases | Yes (working build each stage) | High (early API + UI validation) | Balanced & clear | Optimal — fits 4-stage delivery cleanly |
| Agile / Scrum | Very High | Yes (per sprint) | High | High ceremony (standups, velocity) | Over-ceremonious for single-repo student project |
| Spiral Model | High | Prototype per loop | Very High | Very High | Excessive risk analysis overhead for <10 KLOC |
| V-Model | Low | No | Medium (strict test tiers) | High | Useful test tiers adapted into Incremental QA |
