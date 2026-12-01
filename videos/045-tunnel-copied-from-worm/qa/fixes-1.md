# 045 QA round 1: fixes

- r1-5: lowered the 1825 pill to y 3.1 and moved the 1828 FLOOD pill down and back (y 2.7, z 7.5) so both sit inside the frame.
- r1-8: lowered the 1834 and GOVERNMENT LOAN pills (y 3.0, z 2.0); Brunel now holds a rolled loan paper with a red wax seal in his left hand in s6 and points with it on "loan".
- r1-9: the "brick wall" at 43.4-43.7 s was the outgoing half of the whip pan into s8 swinging onto the 1843 tunnel wall; s8 now comes in on a cut (and its swish is removed).
- r1-11: lowered the SPLIT INTO CELLS and HOLDS BACK THE GROUND pills (TH + 0.6 / TH + 1.0 in model space, shifted toward the camera side) so they stay inside the frame.
- r1-12: three small miners stand in the right passage's shield cells (two on the floor tier, one on the second) and dig at their boards from "each miner" (52.2 s) to the creep; they ride on a group that moves with the shield. The camera now sees them from the model's cut-away right side.
- r1-13: the reveal camera no longer goes to the shield's front; from 49.8 s it stays on the model's cut-away right side, 1 m or more from the shield, so no shield slab crosses the lens at 56 s.
- r1-1: the s1 end point holds its aim (look x -0.9) instead of panning further right; on stills at 6.2 and 6.7 s Brunel is in the left-centre of the frame with THE THAMES pill and the brig.
- r1-2: the 1807 miner turned to a three-quarter view (yaw 0.67) facing the end wall and the camera, the strike point moved to the near end of the wall, and he stands 0.5 m from it (REACH now 10 cm, was 9 to 26 cm).
- r1-3: SOFT GROUND pill moved up and in (x -4.5, y -0.9) onto the sand layer. The 7 cm "feet into the floor" at 10.1 s is the flood water rising round his feet (the water plane), on purpose. The section's SLIDE,PAN is still flagged (the rise from the heading to the river), not changed this round.
- r1-4: SHIPWORM and HARD SHELLS pills moved beside the timber (0.55 m to its right), clear of Brunel's face; the dock worker starts 6.5 m to the right (off frame) and walks in faster, so he enters as the camera widens on "laughed".
- r1-6: the left spoil wagon moved from z 6.5 to z 24, out of the flood flight's retreat; the runners keep their lanes.
- r1-7: s5 is a push, not a pan: the camera keeps one aim between the WORKS STOPPED sign (back left) and the dock worker (middle right), fov 40 to 36; the dock worker starts closer so he is in by 33 s. flightcheck no longer flags s5.
- r1-10: the worm already rasps (its shells animate and wood chips fly from 46.1 s); the void swing is gone: the worm is now seen from its side and rear, looking toward -z, with the tunnel model beyond it, and the camera pushes past the worm onto the model (no turn; flightcheck TURN gone, a SLIDE flag remains at 49.2 s).
- r1-14: skipped. The loop rule is that the last frame matches frame 0 (loopcheck.mjs passes at a 0.36 mean difference); a dock worker at the edge of the closing frame would break that match.
- Flights scored 4 or less: s1, s2, s3, s5, s7, s9, back got the fixes above; s4 got the pill and wagon fixes (its droplets and mist are already there); s6 got the pills and the loan paper (lantern warmth unchanged); s7's walk and lamps unchanged apart from the cut into s8; back unchanged (see r1-14).
