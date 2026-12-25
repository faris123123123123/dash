import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {N,Piece,deal,place,canPlace,nearestPlacement} from './logic'
import {sfx,alarm,unlock,setSoundOn} from './audio'
import CinematicIntro from './intro'
import FarisCompanion from './FarisCompanion'
import {gameEvents} from './game-events'
import {HAND} from './poses'
import './style.css'
const COL=['#1b2257','#4fd8ff','#ffcc4d','#ff6fae','#8cf07a'],S=60
const load=()=>{try{return +(localStorage.getItem('dash-best')||0)}catch{return 0}}
const fresh=()=>{const board=Array<number>(64).fill(0);return {board,tray:deal(board) as (Piece|null)[],score:0,combo:0}}
type Fx=NonNullable<ReturnType<typeof place>>&{added:number[]}
const ease=(t:number)=>t<.5?4*t*t*t:1-(-2*t+2)**3/2
const back=(t:number)=>1+2.7*(t-1)**3+1.7*(t-1)**2
function App(){
  const [screen,setScreen]=useState<'lobby'|'play'|'pause'>('lobby')
  const [intro,setIntro]=useState(()=>{
    try{return sessionStorage.getItem('dash-cinematic')!=='seen'}
    catch{return true}
  })
  const [g,setG]=useState(fresh),[best,setBest]=useState(load),[sound,setSound]=useState(true)
  const [drag,setDrag]=useState<{i:number,x:number,y:number,lift:number}|null>(null)
  const [fx,setFx]=useState<Fx|null>(null)
  const cv=useRef<HTMLCanvasElement>(null)
  const beams=useRef<HTMLCanvasElement>(null)
  const shotStart=useRef(new WeakMap<object,number>())
  const over=!fx&&!g.tray.some(p=>p&&canPlace(g.board,p))
  const target=(position=drag)=>{
    const p=position&&g.tray[position.i];if(!p||!cv.current)return null
    const r=cv.current.getBoundingClientRect(),c=r.width/N
    const w=Math.max(...p.cells.map(a=>a[0]))+1,h=Math.max(...p.cells.map(a=>a[1]))+1
    return {p,x:Math.round((position.x-r.left)/c-w/2),y:Math.round((position.y-position.lift-r.top)/c-h/2)}
  }
  useEffect(()=>{
    const ctx=cv.current?.getContext('2d');if(!ctx)return
    let id=0;const t0=fx?(shotStart.current.get(fx)??shotStart.current.set(fx,performance.now()).get(fx)!):performance.now()
    const cell=(x:number,y:number,color:string,k=1)=>{const z=(S-6)*k;ctx.fillStyle=color;ctx.fillRect(x*S+(S-z)/2,y*S+(S-z)/2,z,z)}
    // Full-screen layer: every beam starts at Faris's palm, then sweeps its line.
    const shoot=(ms:number)=>{
      const o=beams.current,c=o?.getContext('2d');if(!o||!c)return
      if(!fx?.hit.size||ms>=800){
        if(ms>=800&&o.width&&o.height){c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,o.width,o.height);c.restore()}
        return
      }
      const dpr=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight
      if(o.width!==W*dpr||o.height!==H*dpr){o.width=W*dpr;o.height=H*dpr}
      c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H)
      const faris=document.querySelector('.faris'),board=cv.current
      if(!faris||!board)return
      const f=faris.getBoundingClientRect(),r=board.getBoundingClientRect(),cell=r.width/N
      const flip=matchMedia('(orientation:landscape) and (max-height:600px)').matches
      const hx=f.left+f.width*(flip?1-HAND.x:HAND.x),hy=f.top+f.height*HAND.y
      const charge=Math.min(1,ms/200),fade=ms<650?1:(800-ms)/150
      c.globalCompositeOperation='lighter';c.lineCap='round';c.globalAlpha=fade
      const line=(pts:number[][],wd:number)=>{for(const [k,col] of [[1,'rgba(255,79,216,.4)'],[.55,'rgba(110,230,255,.85)'],[.22,'#fff']] as [number,string][]){
        c.strokeStyle=col;c.lineWidth=wd*k;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}}
      const reach=Math.min(1,Math.max(0,(ms-200)/150)),sweep=ease(Math.min(1,Math.max(0,(ms-320)/240)))
      const fire=(sx:number,sy:number,ex:number,ey:number)=>{
        if(!reach)return
        const pts=[[hx,hy],[hx+(sx-hx)*reach,hy+(sy-hy)*reach]]
        if(sweep)pts.push([sx+(ex-sx)*sweep,sy+(ey-sy)*sweep])
        line(pts,cell*.6*(1+Math.sin(ms/22)*.12))
      }
      fx.rows.forEach(i=>{const y=r.top+(i+.5)*cell;fire(flip?r.right:r.left,y,flip?r.left:r.right,y)})
      fx.cols.forEach(i=>{const x=r.left+(i+.5)*cell;fire(x,r.top,x,r.bottom)})
      const size=8+charge*16+Math.sin(ms/30)*2
      const orb=c.createRadialGradient(hx,hy,0,hx,hy,size)
      orb.addColorStop(0,'#fff');orb.addColorStop(.45,'rgba(110,230,255,.8)');orb.addColorStop(1,'rgba(110,230,255,0)')
      c.fillStyle=orb;c.fillRect(hx-size,hy-size,size*2,size*2)
    }
    const draw=(now:number)=>{
      const ms=fx?(now-t0)*1.3:0,clear=ease(Math.min(1,Math.max(0,(ms-360)/390)))
      const b=fx?(fx.hit.size?(ms<750?fx.placed:fx.board):fx.board):g.board
      ctx.clearRect(0,0,480,480);b.forEach((v,i)=>{const x=i%N,y=Math.floor(i/N);cell(x,y,COL[0])
        if(v){
          const hit=!!fx?.hit.has(i),progress=hit?clear:0
          ctx.globalAlpha=1-progress
          const pop=fx?.added.includes(i)?Math.max(.08,back(Math.min(1,ms/240))):1
          cell(x,y,hit&&progress>.65?'#ffffff':COL[v],pop*(1-progress*.78))
          ctx.globalAlpha=1
        }})
      const h=target()
      if(h){const snapped=nearestPlacement(g.board,h.p,h.x,h.y),x=snapped?.x??h.x,y=snapped?.y??h.y
        h.p.cells.forEach(([a,c])=>cell(x+a,y+c,snapped?COL[h.p.color]+'99':'#ff385c88'))}
      if(fx&&ms>520&&ms<850)fx.hit.forEach(i=>{const x=i%N*S+30,y=Math.floor(i/N)*S+30,d=(ms-520)/5,z=12*(1-(ms-520)/330)
        ctx.fillStyle='#ffd9f6';for(const [a,c] of [[1,1],[-1,1],[1,-1],[-1,-1]])ctx.fillRect(x+a*d,y+c*d,z,z)})
      shoot(ms)
      if(fx&&ms>=(fx.hit.size?850:300)){shoot(9999);setFx(null);return}
      if(fx)id=requestAnimationFrame(draw)
    }
    draw(performance.now());return()=>cancelAnimationFrame(id)
  },[g,drag,fx,screen])
  const danger=sound&&screen==='play'&&!over&&g.board.filter(Boolean).length>=40
  useEffect(()=>{setSoundOn(sound);alarm(danger)},[sound,danger])
  useEffect(()=>{
    if(over&&screen==='play'){
      sfx('lose')
      gameEvents.emit('game:over',{score:g.score})
    }
  },[over,screen,g.score])
  useEffect(()=>{
    const tap=(e:Event)=>{unlock();if((e.target as Element).closest('button'))sfx('click')}
    document.addEventListener('click',tap);document.addEventListener('pointerdown',unlock)
    return()=>{document.removeEventListener('click',tap);document.removeEventListener('pointerdown',unlock)}
  },[])
  const drop=(position=drag)=>{
    const h=target(position);setDrag(null);if(!h)return
    const snapped=nearestPlacement(g.board,h.p,h.x,h.y);if(!snapped)return
    const r=place(g.board,h.p,snapped.x,snapped.y,g.combo);if(!r)return
    const tray=g.tray.map((p,i)=>i===drag!.i?null:p),score=g.score+r.points
    setG({board:r.board,score,combo:r.combo,tray:tray.some(Boolean)?tray:deal(r.board)})
    setFx({...r,added:h.p.cells.map(([x,y])=>(snapped.y+y)*N+snapped.x+x)});sfx(r.hit.size?'clear':'place');if(r.combo>1||r.rows.length+r.cols.length>1)sfx('combo')
    gameEvents.emit('board:danger',{active:r.board.filter(Boolean).length>=40})
    gameEvents.emit('piece:placed',{rows:r.rows.length,columns:r.cols.length,combo:r.combo,score})
    if(score>best){setBest(score);try{localStorage.setItem('dash-best',''+score)}catch{}}
  }
  const restart=()=>{setG(fresh());setFx(null);gameEvents.emit('session:started',{});setScreen('play')}
  const toggleFullscreen=()=>{
    if(document.fullscreenElement){void document.exitFullscreen()}
    else void document.documentElement.requestFullscreen?.()
  }
  const soundBtn=<button onClick={()=>setSound(!sound)}>Sound: {sound?'On':'Off'}</button>
  const completeIntro=()=>{
    setIntro(false)
    try{sessionStorage.setItem('dash-cinematic','seen')}catch{}
  }
  if(screen==='lobby')return <>
    <main className={`lobby${intro?' lobby-behind-intro':' lobby-revealed'}`}>
    <h1>DASH</h1><img src="/faris/idle.png" alt="Faris"/><p>“Ayo, kita tembak semua baris!”</p>
    <button className="go" onClick={restart}>START GAME</button>{soundBtn}
    <a href="https://www.instagram.com/farishadmade/" target="_blank" rel="noreferrer">FARISHADMADE</a></main>
    {intro&&<CinematicIntro onComplete={completeIntro}/>}
  </>
  const held=drag?g.tray[drag.i]:null,u=(cv.current?.clientWidth||320)/N
  return <main>
    <header><b>DASH</b><span>Score {g.score}</span><span>Best {best}</span><button onClick={()=>setScreen('pause')}>Pause</button><button className="fullscreen" onClick={toggleFullscreen}>Full</button></header>
    <FarisCompanion events={gameEvents} shooting={!!fx?.hit.size}/>
    <canvas ref={beams} className="beams" aria-hidden="true"/>
    <canvas ref={cv} width={480} height={480}/>
    <div className="tray">{g.tray.map((p,i)=><div key={p?`${i}-${p.color}-${p.cells}`:i} className={drag?.i===i?'slot on':'slot'}
      onPointerDown={e=>{if(!p)return;e.currentTarget.setPointerCapture(e.pointerId);gameEvents.emit('piece:grabbed',{});setDrag({i,x:e.clientX,y:e.clientY,lift:e.pointerType==='touch'?80:0})}}
      onPointerMove={e=>{if(drag){e.preventDefault();setDrag({...drag,x:e.clientX,y:e.clientY})}}} onPointerUp={e=>{if(drag)drop({...drag,x:e.clientX,y:e.clientY})}} onPointerCancel={()=>setDrag(null)}>
      {p&&<svg viewBox="0 0 5 5">{p.cells.map(([x,y])=><rect key={x+','+y} x={x+(5-1-Math.max(...p.cells.map(a=>a[0])))/2+.05} y={y+(5-1-Math.max(...p.cells.map(a=>a[1])))/2+.05} width=".9" height=".9" fill={COL[p.color]}/>)}</svg>}
    </div>)}</div>
    {held&&<svg className="ghost" viewBox="0 0 5 5" style={{width:u*5,height:u*5,transform:`translate3d(${drag!.x-u*(Math.max(...held.cells.map(a=>a[0]))+1)/2}px,${drag!.y-drag!.lift-u*(Math.max(...held.cells.map(a=>a[1]))+1)/2}px,0)`}}>
      {held.cells.map(([x,y])=><rect key={x+','+y} x={x+.05} y={y+.05} width=".9" height=".9" fill={COL[held.color]}/>)}</svg>}
    {(screen==='pause'||over)&&<div className="modal">
      <h2>{over?'GAME OVER':'PAUSED'}</h2><p>Score {g.score} · Best {best}</p>
      {!over&&<button className="go" onClick={()=>setScreen('play')}>Resume</button>}
      <button onClick={restart}>{over?'Play Again':'Restart'}</button>{soundBtn}
      <button onClick={()=>setScreen('lobby')}>Main Menu</button></div>}
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
