// Web Audio: unlock on first tap, so later sounds (game over, alarm) also play on phones
export type Sfx='place'|'clear'|'combo'|'lose'|'alarm'|'click'
const FILE:Record<Sfx,string>={place:'place',click:'place',clear:'clear',combo:'combo',lose:'lose',alarm:'alarm'}
let ctx:AudioContext|undefined,on=true,loop:AudioBufferSourceNode|undefined,wantAlarm=false
const buf:Record<string,Promise<AudioBuffer>>={}
function init(){
  if(!ctx){ctx=new AudioContext();for(const f of new Set(Object.values(FILE)))buf[f]=fetch(`/sfx/${f}.wav`).then(r=>r.arrayBuffer()).then(a=>ctx!.decodeAudioData(a))}
  if(ctx.state!=='running')ctx.resume()
  return ctx
}
async function start(n:Sfx,vol:number,repeat=false){
  const c=init(),data=await buf[FILE[n]].catch(()=>null)
  if(!data)return
  const s=c.createBufferSource(),g=c.createGain()
  s.buffer=data;s.loop=repeat;g.gain.value=vol;s.connect(g).connect(c.destination);s.start()
  return s
}
export const unlock=()=>{init()}
export const sfx=(n:Sfx)=>{if(on)start(n,n==='click'?.25:.6)}
export async function alarm(active:boolean){
  if(!on){wantAlarm=false;loop?.stop();loop=undefined;return}
  if(active===wantAlarm)return
  wantAlarm=active;loop?.stop();loop=undefined
  if(!active)return
  const s=await start('alarm',.18,true)
  if(!wantAlarm||loop)s?.stop();else loop=s
}
export const setSoundOn=(v:boolean)=>{
  on=v
  if(!v){wantAlarm=false;loop?.stop();loop=undefined}
}
