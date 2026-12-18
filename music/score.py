"""One Light Left / 留一盏星光. Original Field Shift score in D, 6/8.
Render from a folder of verified VSCO 2 CE notes. No network access.
"""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
from functools import lru_cache
import warnings, hashlib, json
warnings.filterwarnings('ignore',category=wavfile.WavFileWarning)
sr=44100
rng=np.random.default_rng(20261218)
roots={'soft':[37,45,49,53,57,61,65,69,73,77,81,85],
       'felt':[61,65,69,73,77,81,85],
       'vc':{43:'G1',50:'D2',57:'A2',64:'E3'},
       'vn':{57:'A2',62:'D3',69:'A3',72:'C4',76:'E4'},
       'box':{84:'C5',91:'G5'}}
def sample_name(inst,n):
 if inst in ('soft','felt'):return f'Player_dyn{1 if inst=="soft" else 2}_rr1_{(n-21)//2:03}.wav'
 key=roots[inst][n]
 return {'vc':f'susvib_{key}_v1_1.wav','vn':f'VlnEns_susVib_{key}_v1.wav','box':f'glock_medium_{key}.wav'}[inst]
def check_sources():
 files={sample_name(i,n) for i in roots for n in roots[i]}
 if Path('tree.json').exists():
  tree=json.loads(Path('tree.json').read_text(encoding='utf-8-sig'))
  assert tree['sha']=='440300901dfe9275fd84e0b7763af1f8443ae62e'
  manifest={Path(x['path']).name:x for x in tree['tree'] if Path(x['path']).name in files}
  Path('sources.json').write_text(json.dumps({f:[manifest[f]['path'],manifest[f]['sha']] for f in sorted(files)},indent=1)+'\n')
 catalog=json.loads(Path('sources.json').read_text())
 for f in sorted(files):
  raw=Path(f).read_bytes()
  assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()==catalog[f][1],f
 print(len(files),'sample hashes verified')
check_sources()
def filt(x,cut,mode,order=2):
 return signal.sosfilt(signal.butter(order,cut,mode,fs=sr,output='sos'),x,axis=0).astype(np.float32)
@lru_cache(None)
def source(inst,n):
 rate,x=wavfile.read(sample_name(inst,n))
 assert rate==sr
 x=x[:sr*6].astype(np.float32)
 if x.ndim==1:x=np.repeat(x[:,None],2,axis=1)
 x/=np.max(np.abs(x))
 freq=440*2**((n-69)/12)
 x=filt(x,max(39,freq*(.56 if inst in ('soft','felt') else .42)),'high',4)
 x=filt(x,{'vc':3100,'vn':4650,'box':5600,'soft':5200,'felt':8200}[inst],'low')
 wind=inst in ('vc','vn')
 # Trim the quiet bow lead-in and keep the original attack contour.
 if wind:
  rms=np.sqrt(np.mean(x[:len(x)//441*441].reshape(-1,882)**2,axis=1))
  start=max(0,np.flatnonzero(rms>np.max(rms)*.17)[0]-5)
  x=x[start*441:]
 x=x*.76+x.mean(1)[:,None]*.24
 rms=np.sqrt(np.mean(x[int(sr*(.42 if wind else .018)):int(sr*(1.55 if wind else .38))]**2))
 return x/rms
# Each character is an eighth note. Uppercase starts on C5, lowercase on C4.
# Hyphens hold the last note. D major unless explicitly altered.
pitches=dict(zip('cdefgabCDEFGABH',[61,62,64,66,67,69,71,73,74,76,78,79,81,83,86]))
pitches.update({'s':68,'t':70,'u':65,'S':80,'T':82,'U':77,'n':72,'l':58,'k':59,'o':60,'v':60})
harmony={
 'D':[38,45,54,57,62,66],'DA':[45,50,54,57,62,66],
 'DF':[42,50,54,57,62,66],'A':[45,52,57,61,64,69],
 'AC':[37,45,52,57,61,64],'As':[45,52,55,59,62,64],
 'G':[43,50,55,59,62,69],'GB':[47,50,55,59,62,67],
 'Gm':[43,50,55,58,62,67],'Em':[40,47,55,59,62,66],
 'F':[42,49,52,57,61,66],'B':[47,54,57,62,66,69],
 'B7':[47,54,57,63,66,69],'Fs':[42,49,52,58,61,66],
 'E':[40,47,52,56,59,64],'D7':[38,45,54,57,60,66],
 'Fsa':[46,49,54,58,61,64],'BmA':[45,47,54,59,62,66],
 'C':[48,55,60,64,67,71]
}
# Eight phrases: a question, its answer, a lower verse, a build, the crest,
# a quiet music-box interlude, the theme in full, and a suspended turnaround.
phrases=[
 ('D AC B F G DF Em A','a-D-Ca E-Ca-e f-a-bD C--a-- b--D-a f---de g-feb- a---.e'),
 ('D AC B BmA G DF Em A','a-D-Ca E---EF F-ED-b a---fa g-b-DG F-ED-a b--a-g e---.a'),
 ('G A F B Em DF G A','b--a-f e-a-CE C--ba- f---.a g-feg- a-d-fa b-DE-b a---..'),
 ('G A F Fs B E Em As','b--D-E E-DCE- F--ECa t-C--E D--ba- s-b-E- g-b-D- E---.E'),
 ('G A F B G DF Em A','G-F-D- E--C-a F-EC-a b--D-E G--F-E F-D-a- b-DE-G E---EF'),
 ('B F G D Em B Gm A','F--E-D C---.a b--a-g f---.. e-g-b- a-f-d- g-u-d- e---.e'),
 ('D AC B BmA G DF Em A','a-D-Ca E---EF A-FE-D F---.a G--F-E F-ED-a b-D-EB A---GF'),
 ('G A F B Em Gm DA As','G-F-D- E-DC-a F--E-C D---.a g-b-D- g--u-d f---.a e---..')
]
# The music box answers the piano in short gaps.
answers={
 1:'...a-C',3:'...fea',5:'...d-a',7:'..ec..',9:'...e-a',11:'..a-d-',13:'...fa-',15:'..e-ca',
 17:'....ae',19:'.b-af-',21:'..d-af',23:'..a-bD',27:'..ftC-',29:'...bes',31:'...aba',
 33:'...a-C',35:'...b-D',39:'..C-a-',
 40:'f-a-D-',41:'C--a-e',42:'g-b-D-',43:'a--f--',44:'e-g-b-',45:'a--d-f',46:'g-u-d-',47:'e--a--',
 49:'..C-ea',51:'..b-a-',53:'...f-a',55:'...a--',57:'...e-a',59:'..a-d-',61:'...gu-',62:'d-a-f-',63:'e--a..'
}
# Cello and first violin lines. Two entries per bar mark the two main pulses.
cello=[
 '0 0 0 0 43 50 52 45','50 49 47 45 43 42 40 45',
 '55 57 54 47 52 54 55 57','55 57 54 46 47 52 55 57',
 '43 45 42 47 43 42 40 45','47 42 43 50 52 47 43 45',
 '50 49 47 45 43 42 40 45','43 45 42 47 40 43 50 0'
]
violin=[
 '0 0 0 0 0 0 0 0','0 0 62 61 59 57 55 57',
 '62 64 61 62 59 57 59 61','62 64 66 64 62 64 67 69',
 '71 69 69 66 67 69 71 73','74 73 71 69 67 66 65 64',
 '66 64 62 61 59 62 67 69','71 69 66 62 59 58 57 0'
]
bars=[]
for changes,tune in phrases:
 assert len(changes.split())==len(tune.split())==8
 bars.extend(zip(changes.split(),tune.split()))
assert all(len(p)==6 for _,p in bars)
# Tempo breathes across cadences.
durations=[]
for i in range(64):
 t=[.302,.287,.298,.277,.266,.314,.285,.315][i//8]
 t*=1+[.02,0,-.01,.027,-.02,-.01,0,.065][i%8]
 if i>60:t*=1+.04*(i-60)
 durations.extend(t*np.array([1.028,.98,.995,1.015,.973,1.009]))
times=np.r_[0,np.cumsum(durations)]
N=round(sr*times[-1]);print('duration',N/sr)
mix=np.zeros((N,2),np.float32)
wet=np.zeros_like(mix)
events=[]
def at(b,t):
 return times[min(b*6+t,384)]
def add(inst,pitch,t,length,level,pan=0):
 events.append((inst,pitch,t,length,level,pan))
def phrase(inst,b,line,octave,gain):
 for j,c in enumerate(line):
  if c in '.-':continue
  end=j+1
  while end<6 and line[end]=='-':end+=1
  t=at(b,j)
  accent=[1.06,.81,.9,1,.84,.83][j]+(.1 if end-j>=2 else 0)
  add(inst,pitches[c]+octave,t+.035+rng.normal(0,.011),at(b,end)-t,gain*accent,.04)
for i,(ch,line) in enumerate(bars):
 section=i//8; pos=i%8
 start=at(i,0);dur=at(i,6)-start
 amp=[.76,.85,.77,.94,1.04,.69,1,.76][section]*[1,.9,.99,.9,1.02,.92,1,.85][pos]
 if i>60:amp*=1-(i-60)*.098
 phrase('lead',i,line,0,.98*amp)
 if i in answers:phrase('box',i,answers[i],12,(.36 if section==5 else .175)*amp)
 # Vary left hand space and voicing, lift the pedal just before the harmony turns.
 voicing=harmony[ch]
 pat=['0124.2','0123..','013.21','01.32.','0124.3','0.124.','0134.2','012.3.'][pos]
 if section in (3,4,6):pat=['012432','012342','012343','013421'][pos%4]
 if section==5 or i>=60:pat=['0.2.3.','01.3..','0.13..','0..2..'][pos%4]
 if i==63:pat='01.3..'
 for j,n in enumerate(pat):
  if n=='.':continue
  p=voicing[int(n)]
  if j==3 and line[j] not in '.-' and pitches[line[j]]==p: continue
  add('left',p,at(i,j)+rng.normal(0,.009)+.012,dur-(at(i,j)-start)-.02,
      amp*[.49,.315,.295,.33,.23,.21][j],-.16)
 # A second piano voice under selected peaks.
 if section in (3,4,6) and line[0] not in '.-' and pitches[line[0]]>=74:
  options=[v+12 for v in voicing if 3<=pitches[line[0]]-v-12<=8]
  if options:add('left',max(options),start+.027,.79,.32*amp,-.02)
 for inst,track,level,pan in [('vc',cello,.35,.18),('vn',violin,.235,-.28)]:
  pitch=int(track[section].split()[pos])
  if not pitch:continue
  add(inst,pitch,start-.17,dur+.12,amp*level,pan)
 if section in (4,6) or i in (28,29,30,31,56,57):
  add('vn',voicing[2]+12,start-.09,dur,.145*amp,.3)
# Make legato tails across beats while preserving small gaps between phrases.
def sample(inst,pitch,count):
 note=min(roots[inst],key=lambda n:abs(n-pitch))
 rate=2**((pitch-note)/12)
 y=source(inst,note)
 t=np.arange(count)*rate
 idx=t.astype(int);assert idx[-1]+1<len(y),(inst,note,count)
 a=(t-idx).astype(np.float32)[:,None]
 return (1-a)*y[idx]+a*y[idx+1]
def write(dest,start,sound):
 k=round(start*sr)%N;n=min(N-k,len(sound));dest[k:k+n]+=sound[:n]
 if n<len(sound):dest[:len(sound)-n]+=sound[n:]
for inst,pitch,t,length,level,pan in events:
 piano=inst in ('left','lead')
 if piano:
  hold=max(.13,length+(.135 if inst=='lead' else .025))
  tail=.42 if inst=='lead' else .3
  attack=.002
 elif inst=='box':hold=.09;tail=1.6;attack=.0025
 else:hold=length-.09;tail=.47;attack=.36
 count=int(sr*(hold+tail));s=np.arange(count)/sr
 env=np.minimum(1,s/attack)**.8*np.clip(1-(s-hold)/tail,0,1)**1.75
 if piano:
  tone=sample('soft',pitch,count)
  if inst=='lead':
   ratio=np.clip(.22+.39*level,.34,.7)
   tone=(1-ratio)*tone+ratio*sample('felt',pitch,count)
  level*=np.interp(pitch,[38,54,64,76,85],[1.35,1.11,1,.89,.76])
  pan+=np.clip((pitch-62)*.006,-.14,.14)
 elif inst=='box':
  tone=sample('box',pitch,count)
  f=440*2**((pitch-69)/12)
  tines=.33*np.sin(2*np.pi*f*2.013*s)*np.exp(-s*14)+.13*np.sin(2*np.pi*f*3.92*s)*np.exp(-s*36)
  tone+=tines[:,None]
  env*=np.exp(-s*1.7)
  pan+=(-.28 if pitch<87 else .24)
 else:
  tone=sample(inst,pitch,count)
  env*=.81+.2*np.sin(np.pi*s/(hold+tail))
 level*=rng.uniform(.96,1.04)
 tone*=np.sqrt(np.array([1-pan,1+pan]))
 tone*=np.float32(level)*env[:,None].astype(np.float32)
 write(mix,t,tone)
 write(wet,t,tone*({'lead':.94,'left':.8,'box':1.32,'vc':.72,'vn':.88}[inst]))
print(len(events),'notes')
# Stereo room impulse, early reflections and diffuse tail. Wrap instead of truncating the tail.
for side in range(2):
 t=np.arange(int(2.85*sr))/sr
 ir=rng.normal(size=len(t))*np.exp(-t*3.0)*np.minimum(1,t/.085)**1.2
 ir=filt(filt(ir,210,'high'),5300,'low')
 ir/=np.linalg.norm(ir)
 ir[:int(.022*sr)]=0
 ir*=.26
 for lag,v in [(.031,.14),(.049,-.11),(.066,.09),(.092,.075),(.158,.06)]:
  ir[int((lag+rng.uniform(-.005,.005))*sr)]+=v
 rv=signal.oaconvolve(.65*wet[:,side]+.35*wet[:,1-side],ir)
 mix[:,side]+=rv[:N];mix[:len(rv)-N,side]+=rv[N:]
del wet
mix=filt(mix,36,'high')
# Soft stereo-linked dynamics, circular smoothing at loop seams.
from scipy.ndimage import uniform_filter1d
pwr=uniform_filter1d(np.mean(mix**2,axis=1),int(sr*.36),mode='wrap')
gain=uniform_filter1d((1+pwr/.35)**(-.205),int(sr*.25),mode='wrap')
mix*=gain[:,None]
rms=np.sqrt(np.mean(mix**2));peak=np.max(np.abs(mix));print('crest',20*np.log10(peak/rms))
mix=.85*np.tanh(mix*(.156/rms)/.85)
mix[:400]*=np.linspace(.02,1,400)[:,None];mix[-400:]*=np.linspace(1,.02,400)[:,None]
assert np.isfinite(mix).all()
wavfile.write('mix.wav',sr,mix.astype(np.float32))
