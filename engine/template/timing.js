// Timing, from the narration in sentence_times.json. Shared by the places, their acting and their cameras.
export const FPS = 30;
export const FRAMES = 300; // narration length + 0.5 s, in frames
export const LENGTH = FRAMES / FPS;

// Word times (s) that on-screen events hit
export const W = { first: 0.1, second: 4.2 };

// Where the PLACE changes (s), in the gaps between sentences. Inside a place the camera flies on without a cut.
export const CUT = { a: 0, end: LENGTH };
