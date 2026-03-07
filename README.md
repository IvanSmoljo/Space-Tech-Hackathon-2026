# LACE

**LEO Autonomous Coordination Engine**  
The autonomous traffic layer for a safer and more sustainable space economy.

**Live MVP:** https://lace-apollo-13.lovable.app/

LACE is a concept for autonomous satellite collision-avoidance negotiation in Low Earth Orbit. Instead of relying on slow human-to-human coordination, LACE lets software agents evaluate conjunction risk and agree on a safer, lower-cost maneuver in seconds.

## Why LACE

Low Earth Orbit is becoming dangerously crowded.

- More than **12,000 active satellites** are already operating today
- That number could exceed **100,000 by 2040**
- Debris fragments can travel at roughly **28,000 km/h**
- Operators already face **thousands of conjunction alerts per week**

Today, collision avoidance is still largely manual. Operators often email or call each other to decide who should move. That process does not scale for the next generation of mega-constellations, Earth observation missions, and critical space infrastructure.

The stakes are high:

- **Operational:** manual coordination creates delay and alert fatigue
- **Economic:** every unnecessary maneuver burns Delta-V and shortens satellite lifetime
- **Environmental:** one serious collision can create cascading debris and accelerate Kessler Syndrome

## What LACE Does

LACE treats collision avoidance as a coordination problem, not just a detection problem.

When two satellites are predicted to enter a risky conjunction:

1. A conjunction is detected
2. Each satellite is represented by an autonomous agent
3. The agents exchange constraints and maneuver proposals
4. LACE evaluates the tradeoff between safety, fuel cost, and mission loss
5. The system selects the least harmful maneuver for the broader orbital ecosystem

Think of it as vehicle-to-vehicle negotiation for satellites.

## Current MVP

The current MVP is a visual mission-control style prototype built to demonstrate the core idea clearly.

It includes:

- a 3D Earth view with projected satellite congestion for a selected year
- a timeline control to explore denser orbital traffic over time
- a demo mode that triggers a conjunction scenario between two satellites
- a live negotiation panel showing proposal, counterproposal, evaluation, and accepted maneuver
- a resolved outcome state showing how the risk is reduced

The current prototype is intentionally focused. It proves that satellites can do more than detect risk: they can negotiate a resolution.

## Why It Matters

Modern society depends on space infrastructure for:

- communications
- navigation
- climate monitoring
- disaster response

As the space economy grows, manual collision coordination becomes a bottleneck. LACE aims to become a missing coordination layer for future space traffic management: one that is faster, more scalable, and more resource-efficient than purely human workflows.

## What Makes LACE Different

- It focuses on **autonomous maneuver negotiation**, not just alert generation
- It aims to optimize the system-level outcome, not only one operator's preference
- It is designed to evolve toward real **CDMs**, **TLE-based inputs**, and richer AI-assisted risk models
- It creates a clear path from visual prototype to future operator tooling and coordination infrastructure

## Next Steps

- connect the negotiation layer to real or historical conjunction datasets
- improve scoring and prioritization with richer models
- expand from one demo case to a broader operator review workflow
- validate the concept with real operational stakeholders
