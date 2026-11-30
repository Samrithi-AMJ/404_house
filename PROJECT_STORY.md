# Project Story: The Bolt House

This entry was built for the 404 Hackathon on haX.baby.

### World: Haunted

The Bolt House treats broken web addresses as physical mechanical failures. Rather than showing a generic error screen, an unmatched URL is represented as a mechanical unit whose fastening nuts rattled loose from their bolts. 

Visitors stabilize the unit by solving a progressive 12-level nut sorting challenge. As levels advance, players encounter shrouded nuts, time pressure from a burning candle, Hanoi-style size restrictions, and cursed bolts that rearrange hidden components.

### Implementation

The project was constructed from an empty repository using vanilla web technologies (HTML5, CSS3, and modern ES modules) with zero build steps or external dependencies. 

Key technical elements include:
- A custom Mulberry32 PRNG seeded from the URL pathname, providing deterministic and reproducible puzzles for any given broken route.
- A BFS solver using state symmetry hashing to verify that every generated puzzle configuration is solvable.
- Dynamic Web Audio synthesis for tactile audio feedback, silent by default.
- Complete accessibility support, including full keyboard navigation, screen reader live regions, high-contrast symbols, and a calm mode.

Completing all twelve levels activates the machine's green indicator lamp and displays a recovered dispatch log, lighting the way back to the main workshop office.
