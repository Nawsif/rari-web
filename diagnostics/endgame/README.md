# Endgame verification

Both main and Orbital Gate ending transitions execute in the browser build and reach their credits at 3840×2160. Tests used a fresh temporary browser profile with staged progress; they do not represent a full unassisted playthrough. The installed game files and shipped game logic were not modified during this verification.

Main mode: staged 8,199,999,999 admissions with endingSeen=false. Actual door input admitted the final guests; the game reached 8.2 billion, displayed credits, set endingSeen=true, and recorded endingRuns=1. Keep running worked. Reload preserved completion and Continue resumed the completed branch. Site selection, franchise perk purchase and signing the agreement started Branch 2 at Seaside with reset run progress and preserved history.

Orbital Gate: first tested an ordinary orbital-limit run ending and its 475-star reward. Then staged final-stage unlocks and the Titan prerequisite with ended=false. The game spawned the Titan and responded to charging input. To isolate the final transition, charge was staged to 99.5%, with the capacity perk at its native maximum level 2 and matching runtime capacity. Additional pointer input triggered the real launch. The game set ended=true, incremented titans to 1, displayed the ending record and Thank you for playing credits, and enabled infinite continuation. Reload retained ended=true, titans=1, infinite=true and inRun=true. These later side-story tests used syncshaders=1.

No browser exceptions, failed requests or native traps were observed in these tests. Some rendering draws were reported as unsupported stages, so complete visual equivalence is not established.

Historical finding (fixed in the follow-up below): branch_1.png, the image used in the endgame newspaper, has incorrect blank RGB content. The default shader path produced an opaque white image. With synchronous shader compilation the alpha channel contains variation but RGB remains white. Neither result is a correct captured scene. The defect does not prevent selecting a site, signing the agreement or starting Branch 2. The follow-up below identifies the cause and verifies the shipped fix.

The screenshots and state summaries alongside this file document the successful paths and the defect. Full endgame fidelity, every branch/rebirth, all late upgrades, original-native visual comparison and remote Pages hosting remain unverified.

## Newspaper correction and fix

The earlier RGB-only assessment was incomplete: BranchPhoto.Halftone intentionally stores white RGB and uses alpha for the picture, then the UI tints it. The synchronous-render test PNG contains a valid halftone door image in alpha. The default asynchronous shader path dropped draws needed for the one-shot camera render. Setting Module.uewAsyncShaders=false preserves them; the fresh newspaper now displays the captured door correctly (newspaper-fixed.png). This may cause pauses during first shader compilation. Existing blank PNGs already saved before this fix are not reconstructed automatically.

A further staged Branch 2 completion passed at 8.61 billion admissions with the fixed default shader behavior. The game created branch_2.png with nonconstant alpha (standard deviation about 92), set endingSeen=true, retained two history entries and offered Open Branch 3. These are targeted ending-transition tests, not a complete economy or progression playthrough.

Follow-up controls also passed: cancel opening the next branch, return from credits to the main menu, reload the completed second branch, and sign/open Branch 3 at Luxury Store. The saved state reports branch=3, site=3, people=0 and two retained history entries. The second photo also survived reload byte-for-byte. No further blocking issue was observed in these targeted checks.
