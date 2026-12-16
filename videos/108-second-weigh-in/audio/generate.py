"""Run with ELEVENLABS_API_KEY set. Reuses existing files."""
from pathlib import Path
import subprocess
folder = Path(__file__).parent
effects = {
    'brass': (1.2, 'A single clear bright mechanical brass CLACK with a short resonant metallic ring, antique brass weighing scale hitting a metal stop once. Close crisp foley, isolated.'),
    'boot': (.75, 'One heavy leather boot thump landing on a wooden platform, dry close studio foley.'),
    'hooves': (5, 'Racehorse galloping very fast on packed dirt, crisp rhythmic hoof clops, passing close to the listener. No music or voices.'),
    'stands': (6, 'Distant crowd of spectators cheering at a horse race, outdoor ambience, no clear words.'),
    'leather': (1.25, 'A saddle being lifted, creaky leather and brief jangling metal stirrup buckle. Isolated foley.'),
    'paper': (.85, 'One quick paper card flick with a papery swish. Close mic.'),
    'strain': (1.4, 'Strained wooden board creaking under pressure, close and dry, short groaning squeak.'),
    'pry': (1.5, 'Heavy iron plate scraped up off a wooden bench, brief rattle of metal parts settling.'),
    'wire': (1.65, 'Single taut thin metal wire twangs with a shimmering metallic decay.'),
    'crumbs': (1.1, 'Dry crisp paper wrapper rustling briefly.'),
    'lead': (1.2, 'Heavy lump of metal dragged on gritty dirt, short scrape then dull chunky thud.'),
    'stamp': (.65, 'One forceful old rubber office stamp slamming on paper on a solid oak desk, a dry satisfying thunk.'),
    'horse': (1.6, 'Horse snorting through the nostrils, one gentle breathy horse huff, close up, isolated.')
}
def generate(path, args):
    if path.is_file() and path.stat().st_size > 1000:
        return
    if args[0]=='music':
        import requests, os
        response=requests.post("https://api.elevenlabs.io/v1/music", params={"output_format":"mp3_44100_128"},
            headers={"xi-api-key":os.environ["ELEVENLABS_API_KEY"]},
            json={"prompt":args[-1],"music_length_ms":55000,"force_instrumental":True,"model_id":"music_v1"},timeout=200)
        if not response.ok:
            raise ValueError(response.status_code, response.text[:400])
        path.write_bytes(response.content)
        return
    print(path.name, flush=True)
    subprocess.run(['elevenlabs', *args, '--output-format','mp3_44100_128','--output',str(path),'--quiet'],check=True)
for name,(length,prompt) in effects.items():
    generate(folder/'sfx'/f'{name}.mp3',['text-to-sound-effects','convert','--model-id','eleven_text_to_sound_v3','--duration-seconds',str(length),'--text',prompt])
generate(folder/'score.mp3',['music','compose','--music-length-ms','55000','--force-instrumental','true','--prompt',
    'Playful period detective caper underscore for a fast narrated animated short set at a 1903 racecourse. Close chamber orchestra. Catchy sneaky pizzicato strings from the first beat, soft bassoon answers, light ticking woodblock, a galloping pulse at 128 bpm. Sparse, clear and nimble. At thirty seconds descend to low plucked strings for a secret under the floor. At forty five seconds bring back the bright jaunty theme and finish with a short comical cadence. No singing, no voice, no drums or big swells.'])

