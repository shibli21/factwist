#!/usr/bin/env python
"""Free public YouTube reads for the reverse-engineer-channel skill.

Wraps yt-dlp (must be on PATH). No API key, no paid service, nothing is downloaded
except thumbnails and caption text. All output is JSON on stdout unless --out is given.

  python yt.py list  @handle [--shorts] [--limit 120] [--out list.json]
  python yt.py video VIDEO_ID [VIDEO_ID ...]
  python yt.py transcript VIDEO_ID [--seconds 30] [--lang en]
  python yt.py sheet list.json --out DIR [--cols 6] [--per 30]
  python yt.py search "title words" [--limit 20] [--shorts]
"""
import argparse, io, json, os, statistics, subprocess, sys, tempfile, urllib.request
from datetime import datetime, timezone

sys.stdout.reconfigure(encoding='utf-8')


def ytdlp(*args):
    r = subprocess.run(['yt-dlp', '--no-warnings', *args], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0 and not r.stdout.strip():
        sys.exit(f'yt-dlp failed: {r.stderr.strip()[-600:]}')
    return r.stdout


def emit(data, out=None):
    text = json.dumps(data, ensure_ascii=False, indent=1)
    if out:
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
        with open(out, 'w', encoding='utf-8') as f:
            f.write(text)
        print(json.dumps({'saved': os.path.abspath(out), 'videos': len(data.get('videos', []))}))
    else:
        print(text)


def channel_url(ch, tab):
    if ch.startswith('http'):
        base = ch.rstrip('/')
        for t in ('/videos', '/shorts', '/streams', '/featured'):
            if base.endswith(t):
                base = base[:-len(t)]
        return f'{base}/{tab}'
    if ch.startswith('UC') and len(ch) == 24:
        return f'https://www.youtube.com/channel/{ch}/{tab}'
    return f'https://www.youtube.com/@{ch.lstrip("@")}/{tab}'


def cmd_list(a):
    tab = 'shorts' if a.shorts else 'videos'
    d = json.loads(ytdlp('--flat-playlist', '--playlist-end', str(a.limit), '--extractor-args', 'youtubetab:approximate_date', '-J', channel_url(a.channel, tab)))
    vids = []
    for i, e in enumerate(d.get('entries') or [], 1):
        if not e or e.get('view_count') is None:
            continue
        ts = e.get('timestamp')
        vids.append({'n': i, 'id': e['id'], 'title': e.get('title'), 'views': e['view_count'], 'seconds': e.get('duration'),
                     'approx_date': datetime.fromtimestamp(ts, timezone.utc).strftime('%Y-%m-%d') if ts else None,
                     'url': ('https://www.youtube.com/shorts/' if a.shorts else 'https://www.youtube.com/watch?v=') + e['id'],
                     'thumbnail': f'https://i.ytimg.com/vi/{e["id"]}/mqdefault.jpg'})
    if not vids:
        sys.exit('No videos found on that tab')
    avg = statistics.mean(v['views'] for v in vids)
    # Blocks of neighbours in upload order (list is newest first): up to ten blocks.
    size = max(1, -(-len(vids) // 10))
    blocks = []
    for b in range(0, len(vids), size):
        chunk = vids[b:b + size]
        med = statistics.median(v['views'] for v in chunk)
        blocks.append({'block': len(blocks) + 1, 'newest_n': chunk[0]['n'], 'oldest_n': chunk[-1]['n'],
                       'from': chunk[-1]['approx_date'], 'to': chunk[0]['approx_date'], 'median_views': round(med)})
        for v in chunk:
            v['block'] = len(blocks)
            v['beats_neighbours'] = v['views'] > med
    for v in vids:
        v['ratio'] = round(v['views'] / avg, 2) if avg else None
        v['outlier'] = bool(avg and v['views'] >= 2 * avg)
    emit({'channel': d.get('channel'), 'channel_id': d.get('channel_id'), 'handle': d.get('uploader_id'),
          'subscribers': d.get('channel_follower_count'), 'tab': tab, 'count': len(vids), 'average_views': round(avg),
          'median_views': round(statistics.median(v['views'] for v in vids)),
          'note': 'approx_date comes from "3 weeks ago" style text and is missing for Shorts; run `video` for an exact date. The list is newest first. Views are rounded by YouTube.',
          'blocks': blocks, 'videos': vids}, a.out)


def cmd_video(a):
    out = []
    for vid in a.ids:
        d = json.loads(ytdlp('-J', '--skip-download', f'https://www.youtube.com/watch?v={vid}'))
        date = d.get('upload_date') or ''
        out.append({'id': vid, 'title': d.get('title'), 'channel': d.get('channel'), 'channel_url': d.get('channel_url'),
                    'date': f'{date[:4]}-{date[4:6]}-{date[6:]}' if date else None, 'seconds': d.get('duration'),
                    'views': d.get('view_count'), 'likes': d.get('like_count'), 'comments': d.get('comment_count'),
                    'tags': d.get('tags'), 'description': d.get('description'),
                    'chapters': [{'start': c.get('start_time'), 'title': c.get('title')} for c in d.get('chapters') or []]})
    emit({'videos': out})


def cmd_transcript(a):
    with tempfile.TemporaryDirectory() as tmp:
        ytdlp('--skip-download', '--write-subs', '--write-auto-subs', '--sub-langs', f'{a.lang}.*,{a.lang}', '--sub-format', 'json3',
              '-o', os.path.join(tmp, '%(id)s'), f'https://www.youtube.com/watch?v={a.id}')
        files = sorted(f for f in os.listdir(tmp) if f.endswith('.json3'))
        if not files:
            sys.exit(f'No {a.lang} captions for {a.id}; watch the opening instead, or try --lang')
        # Prefer creator-written captions over the "-orig"/auto variants when both exist.
        pick = min(files, key=lambda f: ('orig' in f, len(f)))
        with open(os.path.join(tmp, pick), encoding='utf-8') as f:
            events = json.load(f).get('events') or []
    lines = []
    for ev in events:
        text = ''.join(s.get('utf8', '') for s in ev.get('segs') or []).replace('\n', ' ').strip()
        t = (ev.get('tStartMs') or 0) / 1000
        if not text or (a.seconds and t > a.seconds):
            continue
        lines.append({'t': f'{int(t // 60)}:{int(t % 60):02d}', 'seconds': round(t, 1), 'text': text})
    emit({'id': a.id, 'captions': pick.split('.', 1)[1].rsplit('.', 1)[0], 'lines': lines,
          'link_format': f'https://www.youtube.com/watch?v={a.id}&t=SECONDSs'})


def cmd_sheet(a):
    from PIL import Image, ImageDraw
    with open(a.list, encoding='utf-8') as f:
        vids = json.load(f)['videos']
    os.makedirs(a.out, exist_ok=True)
    w, h, pad, saved = 320, 180, 6, []
    for start in range(0, len(vids), a.per):
        chunk = vids[start:start + a.per]
        rows = -(-len(chunk) // a.cols)
        sheet = Image.new('RGB', (a.cols * (w + pad) + pad, rows * (h + pad) + pad), '#202124')
        draw = ImageDraw.Draw(sheet)
        for i, v in enumerate(chunk):
            x, y = pad + (i % a.cols) * (w + pad), pad + (i // a.cols) * (h + pad)
            try:
                with urllib.request.urlopen(v['thumbnail'], timeout=20) as r:
                    img = Image.open(io.BytesIO(r.read())).convert('RGB').resize((w, h))
                sheet.paste(img, (x, y))
            except Exception:
                draw.rectangle([x, y, x + w, y + h], outline='#888888')
            label = f' {v["n"]} '
            box = draw.textbbox((x, y), label, font_size=22)
            draw.rectangle([box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 4], fill='#FFE600')
            draw.text((x, y), label, fill='#000000', font_size=22)
        path = os.path.join(a.out, f'sheet-{chunk[0]["n"]:03d}-{chunk[-1]["n"]:03d}.jpg')
        sheet.save(path, quality=85)
        saved.append(os.path.abspath(path))
    print(json.dumps({'sheets': saved, 'note': 'The yellow number is each video\'s n in the list. Shorts thumbnails are a centre crop of the vertical frame.'}))


def cmd_search(a):
    query = f'ytsearch{a.limit}:{a.query}'
    d = json.loads(ytdlp('--flat-playlist', '-J', query))
    out = []
    for e in d.get('entries') or []:
        if not e:
            continue
        # Search results do not mark Shorts, so --shorts keeps Short-length videos (3 minutes or less).
        if a.shorts and not (e.get('duration') and e['duration'] <= 180):
            continue
        out.append({'id': e['id'], 'title': e.get('title'), 'views': e.get('view_count'), 'seconds': e.get('duration'),
                    'channel': e.get('channel'), 'channel_id': e.get('channel_id'), 'channel_url': e.get('channel_url'), 'url': e.get('url')})
    emit({'query': a.query, 'note': 'Ranked by YouTube relevance, not by performance. Run `list` on a channel to get its average before calling a hit an outlier.', 'videos': out})


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
s = p.add_subparsers(dest='cmd', required=True)
c = s.add_parser('list'); c.add_argument('channel'); c.add_argument('--shorts', action='store_true'); c.add_argument('--limit', type=int, default=120); c.add_argument('--out'); c.set_defaults(f=cmd_list)
c = s.add_parser('video'); c.add_argument('ids', nargs='+'); c.set_defaults(f=cmd_video)
c = s.add_parser('transcript'); c.add_argument('id'); c.add_argument('--seconds', type=float, default=0); c.add_argument('--lang', default='en'); c.set_defaults(f=cmd_transcript)
c = s.add_parser('sheet'); c.add_argument('list'); c.add_argument('--out', required=True); c.add_argument('--cols', type=int, default=6); c.add_argument('--per', type=int, default=30); c.set_defaults(f=cmd_sheet)
c = s.add_parser('search'); c.add_argument('query'); c.add_argument('--limit', type=int, default=20); c.add_argument('--shorts', action='store_true'); c.set_defaults(f=cmd_search)
a = p.parse_args()
a.f(a)
