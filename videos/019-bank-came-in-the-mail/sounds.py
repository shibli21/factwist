"""Sound for "The Bank That Came in the Mail" (019-bank-came-in-the-mail).
Run: python engine/tools/mix.py 019-bank-came-in-the-mail   (check with --wav-only; the full render runs it centrally)
Times follow the flights in timing.json (CUT) and the word times (W); the literal offsets are the ones the place files
keep as constants (named beside each line). Library sounds only (CC0 unless noted; the music is CC BY 4.0)."""

OWL = LIB / "owlish-home-202"
FIRE = LIB / "antum-fire/fire-1.wav"
ENGINE = GEN / "sfx100v2_loop_machine_01.ogg"
COINS = RPG / "handleCoins.ogg"

# Music: a subtle suspense bed from the first second to the last, up to the crash, low again under the map
m.music(
    MUSIC,
    [(0.00, -40), (0.30, -24), (CUT["s6"], -23), (W["snapped"], -20), (W["turned"], -17), (W["most"], -18),
     (CUT["s7"], -22), (CUT["s8"], -24), (CUT["s9"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: the street and the road outdoors, birds over the valley, a quiet room tone indoors
for a, b in (("s1", "s2"), ("s5", "s6"), ("s7", "s8"), ("s9", "end")):
    m.place(OUTSIDE, CUT[a], -27, fade_in=0.2, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="street ambience")
m.place(BIRDS, CUT["s2"], -26, fade_in=0.3, fade_out=0.3, length=CUT["s3"] - CUT["s2"], loop=True, note="valley birds")
m.place(OUTSIDE, CUT["s6"], -28, fade_in=0.3, fade_out=0.3, length=CUT["s7"] - CUT["s6"], loop=True, note="canyon air")
m.place(LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav", CUT["s3"], -36, fade_in=0.3, fade_out=0.3,
        length=CUT["s5"] - CUT["s3"], loop=True, note="room tone, office and post office")

# Whip pans where the place changes (the white flashes are left silent)
for i, cut in enumerate(("s4", "s5", "s7", "s9")):
    m.place(SWISH / f"swish-{(9, 4, 6, 2)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1: the hook (street.js HOOK_BRICK = W.mail + 0.06), the mason taps (0.6, 1.1, 1.6, 2.1)
m.place(OWL / "Paper & Stationery/Stationery_05.wav", 0.15, -14, note="wrapped brick lifted out of the crate")
for at in (0.6, 1.1, 1.6, 2.1):
    m.place(IMPACT / "impactPlate_light_000.ogg", at, -20, note="trowel tap")
m.place(IMPACT / "impactWood_medium_001.ogg", W["mail"] + 0.06, -9, note="pressed brick set in the front")
m.place(UI / "drop_002.ogg", W["bricks"] + 0.2, -16, note="BY PARCEL POST pill")

# Flight 2: the valley pills
m.place(UI / "drop_001.ogg", W["y1916"], -16, note="1916 pill")
m.place(UI / "drop_003.ogg", W["railroad"], -14, note="NO RAILROAD pill")

# Flight 3: the office (office.js SLAP_T = W.private + 0.12; the rate card at W.then - 0.3 + 0.36)
m.place(UI / "drop_001.ogg", W["salt"], -17, note="SALT LAKE CITY pill")
m.place(RPG / "bookPlace2.ogg", W["private"] + 0.12, -6, note="freight bill slapped on the desk")
m.place(UI / "error_002.ogg", W["expensive"], -15, note="EXPENSIVE pill")
m.place(OWL / "Paper & Stationery/Stationery_02.wav", W["then"] + 0.06, -14, length=0.8, fade_out=0.2, note="rate card picked up")
m.place(UI / "confirmation_002.ogg", W["parcel"], -16, note="PARCEL POST pill")

# Flight 4: the counter (counter.js LAND_T = W.first + 0.05, STAMP_T = W.crate2 + 0.02, LIFT_T = W.wrapped - 0.1)
m.place(IMPACT / "impactWood_heavy_002.ogg", W["first"] + 0.05, -6, note="first crate lands on the scale")
m.place(GEN / "sfx100v2_metal_01.ogg", W["first"] + 0.15, -18, note="scale needle swings")
m.place(OWL / "Paper & Stationery/Stationery_08.wav", W["wrapped"] + 0.26, -14, length=0.8, fade_out=0.2, note="paper-wrapped brick lifted out")
m.place(UI / "drop_004.ogg", W["ten"], -15, note="10 BRICKS = 50 LB pill")
m.place(IMPACT / "impactWood_medium_003.ogg", W["crate2"] + 0.02, -7, note="clerk stamps the label")

# Flight 5: the stacks (street.js: the drayman sets his crate down on W.stacked)
m.place(IMPACT / "impactWood_heavy_000.ogg", W["stacked"], -8, note="one more crate on the stack")

# Flight 6: the road (road.js SNAP_T = W.snapped, PULL_T = W.brakes - 0.1, ROLL_T = W.failed + 0.12,
# TIP_T = W.turned - 0.02, LAND_T = W.over + 0.36, FIRE_T = W.caught; crates land about TIP_T + 0.6 to 0.85)
m.place(ENGINE, CUT["s6"], -15, fade_in=0.3, fade_out=0.15, length=W["snapped"] + 0.1 - CUT["s6"], loop=True, note="truck grinding uphill")
m.place(GEN / "sfx100v2_metal_hit_02.ogg", W["snapped"], -4, note="drive chain snaps")
m.place(IMPACT / "impactMetal_light_002.ogg", W["snapped"] + 0.06, -9, note="chain whips the sprocket")
m.place(UI / "error_001.ogg", W["snapped"] + 0.05, -16, note="CHAIN SNAPS pill")
m.place(RPG / "creak1.ogg", W["brakes"] + 0.2, -8, note="brake lever hauled back, nothing")
m.place(RPG / "creak2.ogg", W["failed"] + 0.4, -10, note="the truck starts to roll back")
m.place(GEN / "sfx100v2_stones_02.ogg", W["backwards"], -13, note="tyres on gravel, rolling back")
m.place(IMPACT / "impactMetal_heavy_003.ogg", W["over"] + 0.36, -3, note="truck lands on its side")
m.place(IMPACT / "impactWood_heavy_003.ogg", W["over"] + 0.38, -5, note="crates and bed hit the ground")
for i, d in enumerate((0.62, 0.7, 0.78, 0.86)):
    m.place(IMPACT / f"impactPlank_medium_00{i}.ogg", W["turned"] - 0.02 + d, -10, note="crate lands on the road")
m.place(GEN / "sfx100v2_stones_01.ogg", W["turned"] + 0.75, -11, note="bricks scatter")
m.place(FIRE, W["caught"], -11, fade_in=0.25, fade_out=0.3, length=CUT["s7"] - W["caught"], loop=True, note="truck on fire")
m.place(UI / "confirmation_001.ogg", W["fine2"] - 0.1, -17, note="DRIVER UNHURT pill")
m.place(UI / "error_003.ogg", W["most"] + 0.1, -15, note="MOST BRICKS LOST pill")

# Flight 7: the truck pulls in (street.js TR_STOP = W.came + 0.35); the masons tap as the front goes up
m.place(ENGINE, CUT["s7"], -19, fade_in=0.1, fade_out=0.4, length=W["came"] + 0.45 - CUT["s7"], loop=True, note="mail truck arriving")
m.place(UI / "drop_002.ogg", W["thirtySeven"], -14, note="MORE THAN 37 TONS pill")
for i in range(12):
    at = W["still"] + 0.1 + i * 0.48
    if at < CUT["s8"] - 0.1:
        m.place(IMPACT / f"impactPlate_light_00{i % 4}.ogg", at, -21, note="trowel tap")

# Flight 8: the map (map.js: crow from W.crow - 0.35; train W.mail3 to W.railways + 0.35; truck W.truck2 - 0.2 on)
m.place(UI / "drop_001.ogg", W["priced"], -17, note="PRICED BY DISTANCE pill")
m.place(SWISH / "swish-11.wav", W["crow"] - 0.3, -18, note="the crow line draws on")
m.place(UI / "drop_003.ogg", W["flies"], -15, note="ABOUT 125 MILES pill")
m.place(GEN / "sfx100v2_loop_machine_02.ogg", W["mail3"], -25, fade_in=0.2, fade_out=0.3, length=W["railways"] + 0.35 - W["mail3"], loop=True, note="toy train chugging")
m.place(UI / "drop_004.ogg", W["long"], -15, note="NEARLY 400 MILES pill")
m.place(ENGINE, W["truck2"] - 0.2, -26, fade_in=0.2, fade_out=0.3, length=1.9, loop=True, note="toy truck on the last stretch")
m.place(COINS, W["seventyFive"], -10, note="75 cents paid out")
m.place(UI / "error_002.ogg", W["seventyFive"] + 0.05, -17, note="POST OFFICE PAID 75 pill")
m.place(RPG / "handleCoins2.ogg", W["fiftyFour"], -10, note="54 cents paid in")
m.place(UI / "confirmation_003.ogg", W["fiftyFour"], -18, note="SENDER PAID 54 pill")

# Flight 9: the finished front; a soft knock of wood for the last word
m.place(IMPACT / "impactWood_light_001.ogg", W["bank2"] + 0.05, -14, note="last word")
