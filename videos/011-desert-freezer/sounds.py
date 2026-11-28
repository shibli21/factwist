"""Sound for "The Freezer Built in a Desert" (011-desert-freezer).
Run: python engine/tools/mix.py 011-desert-freezer --wav-only   (the full mix runs after the central render)
Times follow the flights in timing.json (CUT) and the word times (W); the few literal offsets are the place files'
own beats (named beside each line). Library sounds only. Edit the lines below and rerun; the picture is not rendered again."""

AMB = LIB / "kresiek-amb-outside/amb_outdoor1_loop.ogg"
CROWD = LIB / "starninjas-crowd/crowd_shouting_0.ogg"
LAUGH = LIB / "supergeek-laughter/ogalaughter_2.ogg"
FRIDGE = LIB / "the-shop/TheShopCollection_convenience_store_drinks_fridge_drone.wav"

# Music: a subtle suspense bed under the whole video, rising to the open door and the ice in summer,
# low again under the reveal, fading only in the last second
m.music(
    LIB / "music/bgm-decisions.mp3",
    [(0.00, -40), (0.30, -24), (CUT["s4"], -23), (CUT["s5"], -21), (CUT["s7"], -19), (W["holdsIce"], -17), (W["some"], -18),
     (CUT["s8"], -24), (CUT["s10"], -23), (LENGTH - 1.0, -24), (LENGTH, -60)],
    note="music bed, CC BY 4.0 Kevin MacLeod",
)

# Beds: desert air at the site by day; a murmuring street in the market; wind at night; the fridge's hum at the end
for a, b in (("s1", "s2"), ("s3", "s4"), ("s5", "s6"), ("s7", "s8")):
    m.place(AMB, CUT[a], -27, fade_in=0.25, fade_out=0.3, length=CUT[b] - CUT[a], loop=True, note="open desert air")
for a, b in (("s2", "s3"), ("s6", "s7")):
    m.place(CROWD, CUT[a], -33, fade_in=0.3, fade_out=0.3, length=CUT[b] - CUT[a], note="market street murmur")
m.place(GEN / "sfx100v2_air_01.ogg", 0.0, -19, fade_out=0.4, note="hot wind over the sand")
m.place(GEN / "sfx100v2_air_01.ogg", CUT["s4"], -18, fade_in=0.2, fade_out=0.6, length=CUT["s5"] - CUT["s4"], loop=True, note="cold night wind")
m.place(FRIDGE, W["fridge"] - 0.7, -22, fade_in=0.3, fade_out=0.6, length=LENGTH - W["fridge"] + 0.7, note="the fridge hums")

# Whip pans only where the place jumps (market, kitchen); the other joins are hard cuts; the one white flash (s8) is silent
for i, cut in enumerate(("s2", "s6", "s10")):
    m.place(SWISH / f"swish-{(9, 6, 6)[i]}.wav", CUT[cut] - 0.09, -15, note="whip pan")

# Flight 1 and 3: the shovel in the pit (site.js: builder swings)
for at in (0.28, 1.07, 8.24, 9.07, 9.96):
    m.place(GEN / f"sfx100v2_stones_0{1 + int(at * 10) % 3}.ogg", at, -13, align="onset", note="shovel bites the sand")
# the merchant laughs, and laughs louder
m.place(LAUGH, W["laughs"] - 0.05, -11, fade_in=0.05, fade_out=0.3, length=1.3, note="the merchant laughs")
m.place(LAUGH, W["laughs2"] - 0.1, -8, fade_in=0.05, fade_out=0.3, length=1.4, note="the merchant laughs louder")
m.place(GEN / "sfx100v2_stones_03.ogg", W["sand"] - 0.2, -20, fade_out=0.6, note="sand running through his fingers")
# the wall goes up east to west (site.js RISE), the ponds are dug
m.place(GEN / "sfx100v2_loop_construction_site.ogg", W["mud"] - 0.2, -23, fade_in=0.3, fade_out=0.5, length=W["ft30"] - W["mud"] + 0.4, note="mud bricks going up")
for i in range(5):
    m.place(IMPACT / f"impactPunch_heavy_00{i}.ogg", W["mud"] + i * 0.55, -16, note="courses thump into place")
m.place(UI / "drop_001.ogg", W["east"], -15, note="EAST TO WEST label")
m.place(UI / "drop_002.ogg", W["ft30"], -12, note="30 FT label")
for i, at in enumerate((W["digs"] + 0.1, W["digs"] + 0.75, W["ponds"] + 0.25, W["louder"] + 0.2)):
    m.place(GEN / f"sfx100v2_stones_0{1 + i % 3}.ogg", at, -14, align="onset", note="digging the ponds")
m.place(UI / "drop_003.ogg", W["north"], -15, note="NORTH SIDE label")

# Flight 4: the sluice lifts and the qanat water floods out (site.js LIFT_T, FLOW_T)
m.place(RPG / "creak1.ogg", W["floods"] - 0.2, -9, note="the wooden sluice board lifts")
m.place(WATER / "splash_03.ogg", W["floods"] + 0.3, -9, note="water bursts out of the channel")
m.place(WATER / "loop_water_01.ogg", W["floods"] + 0.35, -15, fade_in=0.2, fade_out=0.4, length=CUT["s5"] - W["floods"] - 0.35, loop=True, note="water running into the pond")

# Flight 5: dawn, the pole cracks the ice (site.js STRIKES), the slab is carried off
m.place(UI / "drop_001.ogg", W["iceSheet"], -15, note="FROZEN label")
for i, at in enumerate((W["break"] - 0.3, W["break"], W["break"] + 0.42, W["pile"] + 0.3)):
    m.place(IMPACT / f"impactGlass_heavy_00{i}.ogg", at, -9, align="onset", note="the pole cracks the ice")

# Flight 6: the merchant sweats
m.place(UI / "drop_002.ogg", W["summerArr"] + 0.05, -15, note="100°F label (summer)")
m.place(RPG / "cloth2.ogg", W["sweating"] - 0.2, -16, note="fanning himself")

# Flight 7: the south door opens on ice; a coin for a block
m.place(RPG / "doorOpen_1.ogg", W["opens"] + 0.05, -8, note="the heavy wooden door swings open")
m.place(GEN / "sfx100v2_air_02.ogg", W["opens"] + 0.4, -15, fade_out=0.4, note="cold air rolls out")
m.place(IMPACT / "impactGlass_light_001.ogg", W["holdsIce"] + 0.4, -12, note="ice block lifted off the straw")
m.place(UI / "drop_004.ogg", W["holdsIce"], -14, note="ICE IN SUMMER label")
m.place(RPG / "handleCoins.ogg", W["buys"] + 0.05, -8, note="the merchant pays")

# Flight 8: the reveal at night: heat rising, the pond freezing
m.place(UI / "drop_001.ogg", W["dry"] - 0.1, -15, note="DRY, CLEAR AIR label")
m.place(GEN / "sfx100v2_air_01.ogg", W["heat"] - 0.15, -17, fade_in=0.2, fade_out=0.6, length=2.2, note="heat rising away")
m.place(UI / "drop_002.ogg", W["escapes"], -14, note="HEAT OUT label")
m.place(UI / "drop_003.ogg", W["coldSky"], -14, note="COLD SKY label")
m.place(GEN / "sfx100v2_glass_01.ogg", W["sky"] - 0.1, -16, note="the pond crackles into ice")

# Flight 9: the reveal by day: shade, the dome, his height laid along its wall (reveal.js SWING)
m.place(UI / "drop_004.ogg", W["sun"], -15, note="SHADE label")
m.place(UI / "drop_001.ogg", W["mudBrick"], -15, note="MUD BRICK label")
m.place(UI / "drop_002.ogg", W["thicker"], -13, note="OVER 6 FT THICK label")
m.place(SWISH / "swish-2.wav", W["man"] - 0.2, -20, note="the height bar swings down onto the wall")

# Flight 10: the kitchen
m.place(UI / "drop_003.ogg", W["yakhchal"], -15, note="YAKHCHAL label")
m.place(UI / "drop_001.ogg", W["icePit"], -16, note="= ICE PIT label")
m.place(RPG / "doorOpen_2.ogg", W["fridge"] - 0.7, -13, note="the fridge door opens")
m.place(UI / "drop_004.ogg", W["fridge"], -13, note="FRIDGE label")
