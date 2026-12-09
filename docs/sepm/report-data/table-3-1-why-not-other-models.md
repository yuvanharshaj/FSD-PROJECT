# Table 3.1: Rationale for Rejecting Alternative Process Models

| Alternative Model | Primary Limitation | Why Not Selected for SmartPark |
| :--- | :--- | :--- |
| Waterfall Model | Defers executable software and integration until the final coding phase. | Building 4 models, 13+ API endpoints, Leaflet maps, and SlotGrid without intermediate testable drops risks late integration breakage. |
| Agile / Scrum | Assumes multi-sprint ceremonies, story-point velocity history, and active client proxy. | Git history shows rapid vertical stage drops within 1–2 day bursts without sprint ceremonies; Scrum artifacts would be artificial. |
| Spiral Model | Designed for large, high-risk, budget-intensive systems requiring formal prototyping loops. | SmartPark totals 9.521 KLOC using standard MERN libraries, making Spiral quadrant risk modeling disproportionate. |
| Big Bang / Prototype-Only | Lacks structured baselines, traceability, or regression verification. | 24CS51 requires strict SCM baselines, requirements traceability (RTM), and reproducible Quality Assurance. |
