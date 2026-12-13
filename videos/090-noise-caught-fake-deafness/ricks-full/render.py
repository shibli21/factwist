from pathlib import Path
import subprocess,sys
e=Path('../../../engine').resolve()
d=Path.cwd()
driver=(e/'tools/gpurender.mjs').read_text(encoding='utf8')
driver=driver.replace("path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')",repr(e.as_posix())).replace("path.join(ENGINE, 'src/gpu/page.js')","path.join(VIDEOS,name,'page.js')")
page=(e/'src/gpu/page.js').read_text(encoding='utf8')
page=page[:page.index('import { lookOf')]+page[page.index('const W ='):]
page=page[:page.index('    const look =')]+"""    const canvas = document.createElement('canvas');
    const gl = new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
    gl.setSize(W,H);
    const copy=document.createElement('canvas');copy.width=W;copy.height=H;
    const ctx2d=copy.getContext('2d');
    const caption=video.setup(gl);
"""+page[page.index('    // the MP4'):]
if '--survey' in sys.argv: page=page.replace('f/fps','(f*30+14)/fps').replace('f / fps','(f*30+14)/fps')
page=page.replace('const samples = drawFrame({ stage, post: fin, gl, scene, camera, frame: f, fps, maxSamples });','const samples=1;video.draw(f/fps);').replace('gl.info.render.drawCalls','gl.info.render.calls')
if '--survey' in sys.argv: page=page.replace('video.draw(f/fps)','video.draw((30*f+14)/fps)')
(d/'page.js').write_text(page,encoding='utf8')
(d/'driver.mjs').write_text(driver,encoding='utf8')
subprocess.run(['bun','driver.mjs',d.parent.name+'/'+d.name,'--pages','1','--out','picture.mp4',*sys.argv[1:]],check=True)
if '--survey' in sys.argv: sys.exit(0)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','picture.mp4','-i','mix.wav','-c:v','copy','-af','volume=2dB,alimiter=limit=0.83:level=false:latency=true','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest','090-elevenlabs.mp4' if Path('bright.mp3').exists() else '090-full-preview.mp4'],check=True)








