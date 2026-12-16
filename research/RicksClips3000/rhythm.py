"""Measure the speed and persistence of screen travel at 15 Hz with the same tracker as measure_camera."""
import argparse, csv
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from measure_camera import scan, changes, HZ

def runs(mask):
    edges = np.diff(np.r_[0, mask.astype(int), 0])
    return [(a,b) for a,b in zip(np.where(edges==1)[0],np.where(edges==-1)[0])]

def measure(path):
    cv2.setNumThreads(1)
    d=scan(path)
    speed=d['speed'].copy()
    peaks=changes(d['tiny'])
    for j in peaks:
        speed[max(0,j-3):j+3]=np.nan
    ok=np.isfinite(speed)
    v=speed[ok]
    if len(v)<HZ: raise ValueError('Insufficient tracking '+str(path))
    still=runs(speed<.02)
    slow=runs((speed>=.02)&(speed<.30))
    fast=runs(speed>=.30)
    # Counts uninterrupted runs only. An untracked interval breaks a run.
    def longest(r): return max((b-a for a,b in r),default=0)/HZ
    def share(test):return 100*test.sum()/len(v)
    row=dict(id=path.stem,seconds=d['duration'],usable_pct=100*ok.mean(),p10=np.percentile(v,10),
             median=np.median(v),p90=np.percentile(v,90),quiet_pct=share(v<.02),
             glide_pct=share((v>=.02)&(v<.3)),brisk_pct=share(v>=.3),
             longest_quiet=longest(still),longest_glide=longest(slow),longest_brisk=longest(fast),
             stops=' '.join(f'{a/HZ:.2f}-{b/HZ:.2f}' for a,b in still if b-a>=4),
             rushes=' '.join(f'{a/HZ:.2f}-{b/HZ:.2f}' for a,b in fast if b-a>=HZ))
    return {k:round(float(v),4) if not isinstance(v,str) else v for k,v in row.items()}

def references():
    root=Path(__file__).parent
    ids=(root/'top20.txt').read_text(encoding='utf-8-sig').split()
    if len(set(ids))!=20 or len(ids)!=20 or ids[-1]!='_pmioleoeAE':
        raise ValueError('The saved ranking changed. Reclassify formats before measuring.')
    return [root/'videos'/(v+'.mp4') for v in ids[:-1]]

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--render',type=Path)
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    if args.out.suffix.lower()!='.csv':parser.error('Output must be a separate CSV file')
    files=[args.render] if args.render else references()
    with ProcessPoolExecutor(max_workers=min(4,len(files))) as pool:
        rows=list(pool.map(measure,files))
    with args.out.open('w',encoding='utf8',newline='') as f:
        w=csv.DictWriter(f,rows[0].keys(),lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
    if args.render:print(rows[0])
    else:
        for key in list(rows[0])[1:-2]:
            print(key,*np.percentile([r[key] for r in rows],[25,50,75]).round(3))
