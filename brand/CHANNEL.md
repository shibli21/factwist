# Factwist channel setup

Entered on YouTube 2026-11-24 (profile, keywords, audience: not made for kids, upload defaults: Education, English). The description on YouTube is the longer keyword version in Studio.

## Basics

| Field | Value |
|---|---|
| Name | Factwist |
| Handle | `@FactwistStories` (`@Factwist` was taken; set 2026-11-24) |
| Tagline | True stories with a twist. |
| Picture | `avatar-800.png` |
| Banner | `banner-2560x1440.png` |
| Video watermark | `watermark-150.png`, shown for the entire video |
| Language | English |
| Category | Education |

## Description (about 60 words)

Someone does something that looks ridiculous. Everyone laughs. Then it works.

Factwist tells true stories in about a minute: strange inventions, clever loopholes and the tricks your own brain plays on you, each with the real reason shown at the end. New Shorts every week.

Every story is based on real events. Dialogue is dramatised.

## Channel keywords

true stories, history facts, how it works, engineering stories, science explained, animated stories, shorts, loopholes, inventions, psychology facts

## Every Short

- **Title:** one of the tested patterns, under 50 characters: "The [Old Object] That [Beat A Powerful Group]", "Why [Perfect Thing] Doesn't Work", "The [Thing] That Breaks [Country]'s [Law]", "Why Humans Can't [Simple Task]".
- **Description:** the title, one line naming the real event and year, then `#shorts #truestory #history`.
- **Length:** 55 to 65 seconds once the format is proven; no outro and no request to like or follow.
- **Thumbnail:** made with the one template in `engine/tools/thumbnail.mjs` (see `BRAND.md`): hero frame, gold-keyword hook in the caption zone, avatar badge top-left.
- **Captions:** burned into the picture (1 to 3 words) and `out/captions.en.srt` uploaded as English captions.
- **Pinned comment:** one source link for the main fact.
- **Altered content:** the stories are stylised animation of real events, so YouTube's altered-content label is not required for the cartoon itself; tick it only if a video shows a realistic scene that did not happen.

## Posting plan for the first month

1. Publish three Shorts before judging anything; the studied channel's hits came from volume in one format.
2. Use the order in `ideas.md`.
3. After ten Shorts, keep the format whose Shorts beat the others' median views, and drop the weakest.
