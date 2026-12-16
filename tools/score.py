"""Original, loopable cues for 重走长征路. No samples or external recordings."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'art'/'score'
SR=32000
# Each cell is half a beat. A dash extends a note, a dot is a rest.
# Lower case notes are in octave 3, upper case in 4. X is B flat, j is high D.
pitch=dict(zip('cdefgaxCDEFGAXij', [48,50,52,53,55,57,58,60,62,64,65,67,69,70,72,74]))
# Bass note and three open voicings above it
chords={'d':(38,45,53,57),'s':(38,45,52,57),'x':(34,41,50,57),
        'f':(41,48,53,57),'c':(36,43,50,55),'g':(43,50,58,62),
        'a':(33,40,48,55),'p':(38,45,50,55),'h':(41,48,55,60)}
# tempo, bass harmony, solo voice, accompaniment figure, drum accents, verse
cues={
 'cover':(64,'dxfcgdcs','horn','0..1..2.','9.......',
 'D---F-G-|A-----GF|C---a-C-|G-----..|G---D-F-|a-----DC|G--FDC--|D-----..'),
 'yudu':(61,'dfcgdxfp','silk','0.12.1..','........',
 'a--CD---|F---DC..|G--FD-C-|D-----..|a-CDF--G|A---F-D-|C---a-G-|D-------'),
 'xiang':(78,'dxgdxcsp','horn','0...1...','9...6..3',
 'd---a-D-|F---D---|G---F-D-|a-----..|D-F-A---|G---D-C-|E---a---|d-----..'),
 'names':(44,'dxgfscad','air','........','........',
 '..A---G-|F-----..|..D---C-|a-----..|..E---D-|C-----..|a---g-e-|d-----..'),
 'pass':(73,'pcxgdcsd','silk','0.1.02.1','6....3..',
 'd-a--ga-|C--DG---|F---D---|g--aD---|F--GF-D-|C----ag-|e--ga---|d-------'),
 'zunyi':(57,'saxgdxcf','reed','0...21..','........',
 '..a-D--E|G---E---|F-----D-|G-----..|F-D-a-C-|D---F-A-|G---D-C-|a-----..'),
 'chishui':(118,'dpcgxgsa','silk','01.201.2','8..5..64',
 'd.adF-D-|a.D.a.g.|g.CDG-C-|D--.ag..|f.aDF-A-|G.D.G.a.|e-a.D-E-|C---a...'),
 'loushan':(70,'dxfgdcsd','horn','0...1..2','8.....4.',
 'a---D-F-|A-----G-|F---C---|D-----..|a-D-F-A-|i---G---|E---D-a-|D-----..'),
 'jinsha':(75,'fcgdxfcp','silk','012.21..','........',
 'C-DFA---|G---D-C-|D--G..F-|a-----..|F-D-A--G|C---a-C-|D--CG---|D-----..'),
 'luding':(132,'psdxgdca','bow','00.100.1','9.46.574',
 'd.d.ad..|e.e.a-g-|f.a.D-a-|f--.D-C-|g.g.D-G-|a.a.F-D-|C-G-D-C-|a---..ga'),
 'snow':(48,'sgxpdsfp','air','....2...','........',
 'A-----..|..G---D-|F-------|..D-----|a---F-G-|A-----..|i---A---|G-----..'),
 'grass':(50,'gxdsacgd','bow','....1...','........',
 'D---..C-|a-----..|..a-g-f-|e-----..|C---a---|g---..e-|d-f-g---|d-----..'),
 'paper':(69,'dfhcgxfc','silk','0.21..12','........',
 'a-CD..F-|C-a-F---|G-F-C--D|G-----..|D-G--FD-|F---A-F-|C--Da---|g-----..'),
 'liupan':(68,'xfgcdfhc','reed','0.1.2..1','6.......',
 'D--FA---|i---A--G|D----FG-|G-----..|A--GA--i|j---i-A-|G--FA-G-|D-------'),
 'wuqi':(72,'fxcdgfhc','horn','0.12..12','7...4...',
 'F---A--i|j-----A-|G--DC-G-|A-----..|G---D-G-|A---i-A-|G--FA--G|C-------'),
 'letter':(53,'dfxgdchd','silk','0...1...','........',
 'D---..a-|C---F---|D-----..|g-----a-|F---..D-|C---g---|a-----C-|D-------'),
 'road':(84,'dpcgxfcp','bow','01..021.','7...5.3.',
 'd-a-d--f|g---a---|C--ga---|D--Ca-g-|f-D-a---|C---F---|G-D-C-g-|a-----..'),
 'end':(60,'dxfcgxfh','horn','0..12.1.','5.......',
 'D---F-G-|A-----GF|C---a-C-|G-----..|D--FG--A|j---A-G-|F---C-D-|F-------')
}

def smooth(t):
    return np.sin(np.clip(t,0,1)*(np.pi/2))**2

def render(key):
    rng=np.random.default_rng(1934+list(cues).index(key))
    bpm,bass,voice,figure,drums,verse=cues[key]
    bars=verse.split('|')
    assert all(len(s)==8 for s in bars) and len(bars)==len(bass)==8,key
    step=30/bpm
    frames=round(64*step*SR)
    mix=np.zeros((frames,2))
    def play(start,midi,beats,instrument,volume,pan):
        pos=round((start*step+rng.uniform(-.013,.013))*SR)%frames
        hold=beats*step
        tail={'silk':1.6,'drum':1.1,'pad':.68,'air':.44}.get(instrument,.25)
        t=np.arange(round(SR*(hold+tail)))/SR
        freq=440*2**((midi-69)/12)
        if instrument=='drum':
            # Low skin, soft stick noise and tunable cavity resonance.
            ph=2*np.pi*freq*(t+.024*(1-np.exp(-32*t)))
            y=np.sin(ph)*np.exp(-5*t)+.43*np.sin(1.56*ph)*np.exp(-9*t)
            noise=sosfilt(butter(2,1350,fs=SR,output='sos'),rng.standard_normal(len(t)))
            y=(y+noise*np.exp(-39*t))*smooth(t/.003)
        elif instrument=='silk':
            # A plucked string. High partials die away faster than the fundamental.
            ph=2*np.pi*freq*(t+.00072*(1-np.exp(-17*t)))
            y=0
            for n in range(1,12):
                level=np.sin(.67*n)/n**1.25
                y+=level*np.sin(ph*n*(1+.00004*n*n))*np.exp(-t*(.92+.28*n))
            y*=smooth(t/.006)
        else:
            # Independent vibrato and bow onset per part. Slow attacks leave room for speech.
            att,vib,harm={
               'pad':(.71,.0014,[1,.46,.23,.16,.1,.04]),
               'bow':(.15,.003,[1,.69,.48,.27,.19,.16,.09,.065]),
               'horn':(.2,.00095,[1,.85,.59,.34,.15,.08,.036]),
               'reed':(.116,.0036,[1,.35,.12,.058]),
               'air':(.42,.0027,[1,.13,.075])
            }[instrument]
            y=0
            for detune in ([-.0036,-.0004,.003] if instrument=='pad' else [0]):
                vibrato=np.sin(2*np.pi*rng.uniform(4.4,5.6)*t+rng.uniform(0,6))*smooth(t/.45)
                freqcurve=1+detune+vib*vibrato-.012*np.exp(-t*22)
                ph=np.cumsum(freqcurve)*freq*(2*np.pi/SR)
                for n,h in enumerate(harm,1):
                    y+=h*np.sin(ph*n+rng.uniform(0,6))*(.72+.28*smooth(t/(n*.055)))
            if instrument=='pad':y*=.47
            if instrument in ('air','reed','bow'):
                breath=sosfilt(butter(2,[550,3800],fs=SR,btype='band',output='sos'),rng.standard_normal(len(t)))
                y+=breath*(.13 if instrument=='air' else .045)
            y*=smooth(t/min(att,hold*.58))*(.91+.09*np.cos(t*3.2))
        y*=volume*smooth((hold+tail-t)/tail)*rng.uniform(.93,1.07)
        buf=y[:,None]*np.sqrt([1-pan,1+pan])
        n=min(frames-pos,len(buf))
        mix[pos:pos+n]+=buf[:n]
        mix[:len(buf)-n]+=buf[n:]
    for bar,(root,melody) in enumerate(zip(bass,bars)):
        start=bar*8
        tones=chords[root]
        strength=[.9,.84,1,.76,1,1.13,.96,.73][bar]
        for j,v in enumerate(tones):
            play(start+.1*j,v,7.88,'pad',[.28,.155,.14,.1][j]*strength,[0,-.38,.39,-.2][j])
        if key in ('chishui','luding'):
            # Alternating strings, with a breath before the phrase repeats.
            for k in range(4 if bar in (3,7) else 8):
                play(start+k,tones[k%2],.65,'bow',.21*strength,.36)
        elif key in ('xiang','loushan'):
            play(start,tones[1],5,'bow',.24*strength,-.4)
            play(start+5,tones[2],3,'bow',.19*strength,.4)
        elif key=='names' and bar%2:
            play(start+3,tones[1],4,'bow',.19,-.28)
        for k,(a,b,m) in enumerate(zip(figure,drums,melody)):
            if a!='.':
                play(start+k,tones[int(a)+1],2.8,'silk',(.43 if k==0 else .32)*strength,-.38)
            if b!='.':
                play(start+k,36 if k==0 else 41,1,'drum',.086*int(b)*strength,.04)
            if m not in '-.':
                length=1
                while k+length<8 and melody[k+length]=='-':length+=1
                v={'horn':.37,'bow':.4,'reed':.44,'air':.43,'silk':.97}[voice]
                play(start+k,pitch[m],length*.93,voice,v*strength,.1)
        if bar in (2,5,7) and key not in ('names','grass','xiang','luding'):
            play(start+3.5,tones[2]+12,2,'silk',.32,.5)
            play(start+5,tones[3]+12,2,'silk',.24,.47)
    # Circular convolution folds the hall tail into the next cycle.
    dry=mix.copy()
    t=np.arange(int(SR*3.6))/SR
    for ch in range(2):
        ir=rng.standard_normal(len(t))*np.exp(-t*2.2)*smooth((t-.036)/.07)
        ir=sosfilt(butter(1,4600,fs=SR,output='sos'),ir)
        ir*=.35/np.linalg.norm(ir)
        for offset,scale in ((.028,.19),(.047,.14),(.093,.115),(.149,.09)):
            ir[int(SR*(offset+ch*.004))]+=scale
        wet=fftconvolve(dry[:,ch]*.6+dry[:,1-ch]*.4,ir)
        mix[:,ch]+=wet[:frames]
        mix[:len(wet)-frames,ch]+=wet[frames:]
    mix*=.1/np.sqrt(np.mean(mix**2))
    mix=.85*np.tanh(mix/.85)
    dest=OUT/(key+'.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',
        '-codec:a','libmp3lame','-b:a','96k',str(dest)],input=mix.astype('<f4').tobytes(),check=True)
    print(key,round(frames/SR,1),dest.stat().st_size,flush=True)

if __name__=='__main__':
    from multiprocessing import Pool
    OUT.mkdir(parents=True,exist_ok=True)
    with Pool(4) as pool:pool.map(render,cues)
