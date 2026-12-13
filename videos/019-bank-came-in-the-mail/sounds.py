"""Sound for "The Bank That Came in the Mail" v2 (019-bank-came-in-the-mail).
Run: python engine/tools/mix.py 019-bank-came-in-the-mail --wav-only   (the full mix runs centrally after the render)
v2 (2026-12-08): written from scratch on the v2 narration (ElevenLabs el_bright_breath, 54.46 s) and the travelling
camera. Every time is a word (W), a take start (CUT) or a constant the place files export; JS constants are copied
here as numbers with their source named, since a cue sheet cannot import JS (script.md "Handover" lists them).
The mix follows the Ricks Clips study (research/RicksClips3000/top5.md, section 6): a plucked suspense bed about 17 dB
under the voice from the first frame to the last, up about 4 dB for the crash, down a little under the map reveal,
stopped at the end; 3 to 4 effects every 10 s on in-world events and key nouns; an ambience bed per place.
Joins: the six dissolves, the cut into the road and the flash into the reveal are silent; one swish on the whip."""

# ---- constants from the place files (seconds) ----------------------------------------------------------------
SLAP_T = 10.60  # office.js SLAP_T = W.freight: the freight bill hits the desk
COIN_T0 = 11.05  # office.js COIN_T: the FREIGHT coins drop in from W.twice - 0.35, one every 0.055 s, to about 11.55
DROP_T = 16.54  # counter.js DROP_T = W.fifty - 0.08: the tenth brick lands in the crate
SNAP_T = 27.20  # road.js SNAP_T = W.snapped: the drive chain breaks
PULL_T = 28.47  # road.js PULL_T = W.brakes - 0.25: the driver grabs the brake lever (reach takes 0.25 s; the lever swings from PULL_T + 0.3)
ROLL_T = 29.02  # road.js ROLL_T = W.failed + 0.12: the truck starts to roll back
TIP_T = 30.74  # road.js TIP_T = W.turned - 0.02: it goes over the edge
LAND_T = 31.30  # road.js LAND_T = W.over + 0.36: it lands on its side
FIRE_T = 31.50  # road.js FIRE_T = W.caught: the fire starts
FALL_T = 31.47  # road.js: driver.at(W.over + 0.08).fall({ dur: 0.45 }) -> flat on his back at 31.47
STARS_T = 32.76  # road.js: driver.at(W.fine2 - 0.12).gag('stars')
TR_STOP = 35.79  # street.js TR_STOP = W.coming + 0.25: the U.S. MAIL truck stops at the post office
HAMMER_T0 = 34.99  # street.js: masons hammer from CUT.coming, 8 hits each; kit hammer() strikes at start + 0.3 + i / rate
RISE = (36.40, 37.99)  # street.js bankProgress: the front rises from W.watched - 0.1 to W.up + 0.15
FLAP = (40.97, 42.60)  # map.js: the toy crow flaps (Handover)
BOARDS = (42.03, 46.19, 51.33)  # map.js: the 125 MILES, NEARLY 400 MILES and 75 cents boards pop up (Handover)
TRAIN = (44.38, 46.64)  # map.js T1/T2: the toy mail train runs from W.long - 0.2 to W.m400 + 0.3
TRUCK = (49.90, 51.78)  # map.js T3: the toy truck runs from W.last - 0.3 to W.c75 + 0.3

PAPER = LIB / "owlish-home-202/Paper & Stationery"
ENGINE = GEN / "sfx100v2_loop_machine_01.ogg"
ROOM = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"
ROOM2 = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone_2.wav"
FIRE = LIB / "antum-fire/fire-1.wav"
CHIME = UI / "glass_002.ogg"  # the glints (a short glassy ting)

# ---- music: Investigations (pizzicato and mallets over a walking bass), CC BY 4.0 Kevin MacLeod ------------------
# The track measures -19.0 LUFS and the narration -18.4, so a -16 dB gain sits it about 17 dB under the voice.
# Up 4 dB for the crash (snapped 27.2 to fire 31.7), back by the next place; down 1 dB under the map reveal
# (parcel 40.0 to the payoff 52.3; this stretch of the track is itself about 2.5 dB softer, so the bed sits about
# 18.5 dB under the voice there); stopped at the end in 0.3 s, no long fade.
m.music(
    LIB / "music/bgm-investigations.mp3",
    [(0.0, -16), (SNAP_T - 0.4, -16), (SNAP_T, -12), (W["fire"], -12), (W["lost"], -14), (CUT["coming"], -16),
     (W["parcel"] - 0.3, -16), (W["parcel"] + 0.3, -17), (CUT["payoff"] - 0.2, -17), (CUT["payoff"] + 0.3, -16),
     (LENGTH - 0.3, -16), (LENGTH, -40)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# ---- ambience beds: the street and the canyon outdoors (kresiek), room tone indoors (fridge drone, low) --------
def bed(path, a, b, gain, note, fade=0.2):
    m.place(path, a, gain, fade_in=0 if a == 0 else fade, fade_out=fade, length=b - a, loop=True, note=note)

bed(OUTSIDE, 0.0, CUT["office"] + 0.15, -26, "street ambience (hook)")
bed(ROOM, CUT["office"] - 0.1, CUT["counter"], -33, "room tone: office, map room, office")
bed(ROOM2, CUT["counter"], CUT["piled"] + 0.15, -32, "room tone: post office counter")
bed(OUTSIDE, CUT["piled"] - 0.1, CUT["road"], -26, "street ambience (piled)")
bed(OUTSIDE, CUT["road"], CUT["coming"] + 0.15, -27, "canyon air (road)")
bed(OUTSIDE, CUT["coming"] - 0.1, CUT["crow"], -26, "street ambience (coming)")
bed(ROOM, CUT["crow"], CUT["payoff"] + 0.15, -34, "room tone: map room (reveal)")
bed(OUTSIDE, CUT["payoff"] - 0.1, LENGTH, -26, "street ambience (payoff)", fade=0.15)

# ---- 1. hook (street): Coltharp lifts a wrapped brick (pickUp from W.tons + 0.05, 0.45 s); the mason sets his
# brick into the wall on "mail" (street.js putDown ends at W.mail - 0.02), glint at W.mail + 0.04
m.place(PAPER / "Stationery_05.wav", W["tons"] + 0.3, -14, length=0.9, fade_out=0.2, note="paper-wrapped brick lifted out of the crate")
m.place(IMPACT / "impactPlate_light_001.ogg", W["tons"] + 0.45, -19, note="brick clinks against its neighbour as it comes out (QA r1)")
for i in range(6):  # street.js: mason2.at(0.3).hammer(hits 6, rate 2.2): strikes at 0.3 + 0.3 + i / 2.2
    m.place(IMPACT / f"impactPlate_light_00{(i + 2) % 5}.ogg", 0.6 + i / 2.2, -25, note="second mason taps his course down (hook, QA r1)")
m.place(CHIME, W["bricks"] + 0.05, -20, note="glint on the lifted brick")
m.place(IMPACT / "impactPlate_medium_000.ogg", W["mail"] - 0.02, -9, note="brick set on the mortar")
m.place(CHIME, W["mail"] + 0.04, -16, note="glint on the new brick")

# ---- 2. office: the wall clock ticks; he raises the pressed brick on "fine" (office.js carry at W.fine), glint
# at W.pressed + 0.25 (office.js glint)
for k in range(5):
    m.place(UI / "tick_002.ogg", CUT["office"] + 0.25 + k * 0.9, -24, note="wall clock tick")
m.place(RPG / "cloth2.ogg", W["fine"], -18, note="sleeve as he raises the brick to the light")
m.place(CHIME, W["pressed"] + 0.25, -15, note="glint on the pressed brick")

# ---- 3. map (relief model): the END OF TRACK buffer stop on "railroad"
m.place(IMPACT / "impactMetal_light_000.ogg", W["railroad"], -16, note="END OF TRACK buffer stop, on 'railroad'")

# ---- 4. office2: the bill slapped on the desk; the coin cascade onto the FREIGHT pile; glint at W.twice + 0.5
m.place(RPG / "bookPlace2.ogg", SLAP_T, -6, note="freight bill slapped on the desk (office.js SLAP_T)")
m.place(RPG / "handleCoins.ogg", COIN_T0, -9, note="coins pour onto the FREIGHT pile")
m.place(RPG / "handleCoins2.ogg", COIN_T0 + 0.35, -12, note="the last coins land")
m.place(CHIME, W["twice"] + 0.5, -18, note="glint on the FREIGHT pile")
m.place(PAPER / "Stationery_02.wav", W["so"], -16, length=0.7, fade_out=0.2, note="rate card swung round as he turns to us")

# ---- 5. counter (whip in): the tenth brick laid in; the scale needle swings 45 to 50 with a wobble; glints
m.place(SWISH / "swish-9.wav", CUT["counter"] - 0.09, -15, note="whip pan into the counter")
m.place(PAPER / "Stationery_08.wav", W["paper"] - 0.25, -16, length=0.6, fade_out=0.15, note="paper-wrapped brick lowered in")
m.place(IMPACT / "impactWood_medium_002.ogg", DROP_T, -7, note="tenth brick lands in the crate (counter.js DROP_T)")
m.place(LIB / "ez-boings/bung_01.mp3", DROP_T + 0.06, -17, note="scale needle springs to 50")
m.place(IMPACT / "impactBell_heavy_001.ogg", DROP_T + 0.3, -24, fade_out=0.3, length=1.2, note="scale bell dings as the needle reaches 50 (QA r1)")
m.place(CHIME, W["pounds"] + 0.05, -18, note="glint on the scale dial (counter.js glint)")
m.place(UI / "glass_004.ogg", W["allowed"], -17, note="LIMIT 50 LBS sign glints (counter.js glint)")

# ---- 6. counter clerk (fly): the clerk walks up from the pigeonholes (walkTo from W.most + 0.3); points at the door
for i, at in enumerate((18.15, 18.6, 19.05)):
    m.place(STEPS_WOOD[i], at, -19, note="clerk's step on the floorboards")
m.place(RPG / "cloth1.ogg", W["wheres"] + 0.05, -18, length=0.5, fade_out=0.15, note="clerk's arm swings to point at the door")

# ---- 7. street piled: the mail carrier walks in and sets one more crate on the pile on "piled"
for i, at in enumerate((22.55, 22.9, 23.22)):
    m.place(IMPACT / f"footstep_concrete_00{i}.ogg", at, -18, note="carrier's step on the boardwalk")
m.place(IMPACT / "impactWood_heavy_000.ogg", W["piled"], -7, note="crate set down on the pile")

# ---- 8. road (the cut, silent): the truck grinds uphill; the drive chain snaps in sparks
m.place(ENGINE, CUT["road"], -11, fade_in=0.05, fade_out=0.15, length=SNAP_T + 0.12 - CUT["road"], loop=True, note="truck grinding uphill")
m.place(GEN / "sfx100v2_metal_hit_02.ogg", SNAP_T, -6, note="drive chain snaps (road.js SNAP_T)")
m.place(IMPACT / "impactMetal_light_002.ogg", SNAP_T + 0.07, -9, note="chain whips the sprocket")
m.place(GEN / "sfx100v2_metal_02.ogg", SNAP_T + 0.25, -13, note="loose chain clatters on the road")

# ---- 9. road crash (fly): the useless brake, the roll back, over, the crash, fire; the driver flat and dazed
m.place(RPG / "metalLatch.ogg", PULL_T + 0.25, -12, note="brake lever hauled back (road.js PULL_T + reach)")
m.place(RPG / "creak1.ogg", ROLL_T + 0.05, -10, note="the truck starts to roll back")
for i, at in enumerate((ROLL_T + 0.35, W["backwards"], W["backwards"] + 0.45)):
    m.place(GEN / f"sfx100v2_stones_0{i + 1}.ogg", at, -14, note="tyres crunching gravel, rolling back")
m.place(RPG / "creak3.ogg", TIP_T - 0.1, -9, note="the truck tips over the edge (road.js TIP_T)")
for i, at in enumerate((TIP_T + 0.18, TIP_T + 0.4, LAND_T + 0.12, LAND_T + 0.28)):
    m.place(IMPACT / f"impactPlank_medium_00{i}.ogg", at, -10, note="crate bursts on the road")
m.place(IMPACT / "impactMetal_heavy_003.ogg", LAND_T, -4, note="truck lands on its side (road.js LAND_T)")
m.place(IMPACT / "impactWood_heavy_003.ogg", LAND_T + 0.02, -5, note="the bed and crates hit the ground")
m.place(IMPACT / "impactSoft_heavy_001.ogg", FALL_T, -10, note="driver lands flat on his back")
m.place(GEN / "sfx100v2_stones_03.ogg", LAND_T + 0.1, -11, note="bricks scatter")
m.place(GEN / "sfx100v2_stones_02.ogg", LAND_T + 0.55, -15, note="loose bricks bounce once on the road (road.js bounce, QA r1)")
m.place(m.sfx / "fire-whoosh.mp3", FIRE_T, -9, align="onset", note="generated: the fire catches (road.js FIRE_T)")
m.place(FIRE, FIRE_T + 0.4, -8, fade_in=0.4, fade_out=0.25, length=CUT["coming"] + 0.1 - FIRE_T - 0.4, loop=True, note="truck burning (crackle bed)")
m.place(CHIME, STARS_T, -16, note="stars gag twinkle")
m.place(CHIME, STARS_T + 0.22, -19, note="stars gag twinkle")

# ---- 10. street coming: the U.S. MAIL truck whooshes in and brakes; the masons hammer; the front rises; sweat
m.place(SWISH / "swish-11.wav", CUT["coming"] + 0.15, -16, note="mail truck rushes past the lens")
m.place(ENGINE, CUT["coming"] + 0.05, -13, fade_in=0.15, fade_out=0.3, length=TR_STOP + 0.2 - CUT["coming"], loop=True, note="mail truck engine, arriving")
m.place(m.sfx / "brake-squeal.mp3", TR_STOP - 0.15, 8, align="loudest", note="generated: truck brakes squeal to a stop (street.js TR_STOP); file peaks at -18 dBFS")
for i in range(8):
    m.place(IMPACT / f"impactPlate_light_00{i % 5}.ogg", HAMMER_T0 + i / 3.0, -21, note="mason's hammer (rate 3)")
    m.place(IMPACT / f"impactMining_00{i % 5}.ogg", HAMMER_T0 + i / 2.6, -22, note="second mason's hammer (rate 2.6)")
m.place(GEN / "sfx100v2_loop_construction_site.ogg", RISE[0] - 0.1, -20, fade_in=0.3, fade_out=0.3, length=RISE[1] - RISE[0] + 0.3, note="the front rises course by course")
m.place(CHIME, W["up"] + 0.15, -14, note="glint at the top of the finished front (street.js glint)")
m.place(WATER / "bubble_02.ogg", W["cheaper"], -18, note="clerk's sweat drop (sweat gag)")

# ---- 11. map crow (the flash, silent): the toy crow flaps along its line; the 125 MILES board pops up
for k in range(6):
    m.place(RPG / f"cloth{k % 4 + 1}.ogg", FLAP[0] + k * 0.28, -22, length=0.3, fade_out=0.1, note="toy crow's wing flap")
m.place(IMPACT / "impactWood_light_002.ogg", BOARDS[0], -9, note="125 MILES board pops up")
m.place(LIB / "ez-boings/bing_01_0.mp3", BOARDS[0] + 0.05, -20, note="board overshoots and settles")

# ---- 12. map long (fly): the toy mail train chuffs through Colorado; NEARLY 400 MILES pops up
m.place(m.sfx / "toy-train.mp3", TRAIN[0], -13, fade_out=0.2, length=TRAIN[1] - TRAIN[0], note="generated: toy train chuffing")
m.place(m.sfx / "train-whistle.mp3", W["colorado"] - 0.1, -4, fade_out=0.1, note="generated: faint toy train whistle as it crosses into Colorado (QA r1)")
m.place(IMPACT / "impactWood_light_003.ogg", BOARDS[1], -9, note="NEARLY 400 MILES board pops up")
m.place(LIB / "ez-boings/bing_02.mp3", BOARDS[1] + 0.05, -20, note="board overshoots and settles")

# ---- 13. map postage (fly): 54 cents a crate; the toy truck's last stretch; THE MAIL PAID 75 cents pops up
m.place(IMPACT / "impactSoft_medium_002.ogg", W["c54"] - 0.08, -10, note="stamp thud on the 54-cent crate (QA r1)")
m.place(RPG / "handleCoins2.ogg", W["c54"], -12, note="54 cents (the stamped crate glints)")
m.place(ENGINE, TRUCK[0], -21, fade_in=0.2, fade_out=0.3, length=TRUCK[1] - TRUCK[0], loop=True, note="toy truck on the last road")
m.place(IMPACT / "impactWood_light_004.ogg", BOARDS[2], -9, note="75 cents board pops up")
m.place(RPG / "handleCoins.ogg", W["c75"], -10, note="75 cents paid out")
m.place(CHIME, 51.73, -18, note="glint on VERNAL (map.js glint at T3[1] - 0.05)")

# ---- 14. payoff (street): the clerk goes purple and steams on "paid"; a soft knock under the last word
m.place(m.sfx / "steam-ears.mp3", W["paid"], -13, fade_out=0.2, note="generated: steam out of the clerk's ears")
m.place(IMPACT / "impactWood_light_001.ogg", W["bank4"] + 0.05, -14, note="last word")
