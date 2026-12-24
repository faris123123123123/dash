import {useEffect,useRef,useState} from 'react'
import {HAND,POSES,images,type Pose} from './poses'

type IntroProps={onComplete:()=>void}

type Particle={angle:number,radius:number,size:number,speed:number,shade:number}

export default function CinematicIntro({onComplete}:IntroProps){
  const canvas=useRef<HTMLCanvasElement>(null)
  const completed=useRef(false)
  const [phase,setPhase]=useState<'darkness'|'reveal'|'charging'|'blast'|'transition'>('darkness')
  const [skipping,setSkipping]=useState(false)

  const finish=()=>{
    if(completed.current)return
    completed.current=true
    setSkipping(true)
    onComplete()
  }

  useEffect(()=>{
    const cv=canvas.current
    if(!cv)return
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration=reduced?3000:5200
    const ctx=cv.getContext('2d')
    if(!ctx)return
    let frame=0,elapsed=0,last=performance.now(),phaseName=''
    let width=0,height=0
    const particles:Particle[]=Array.from({length:reduced?18:44},(_,i)=>({
      angle:i*2.399,
      radius:.12+((i*37)%100)/100*.42,
      size:1+((i*19)%3),
      speed:.55+((i*11)%40)/100,
      shade:i%4
    }))

    const resize=()=>{
      const dpr=Math.min(window.devicePixelRatio||1,2)
      width=window.innerWidth;height=window.innerHeight
      cv.width=Math.floor(width*dpr);cv.height=Math.floor(height*dpr)
      cv.style.width=width+'px';cv.style.height=height+'px'
      ctx.setTransform(dpr,0,0,dpr,0,0)
    }
    resize()
    window.addEventListener('resize',resize)

    const phaseFor=(t:number)=>{
      if(t<1000)return 'darkness'
      if(t<2500)return 'reveal'
      if(t<3500)return 'charging'
      if(t<4000)return 'blast'
      return 'transition'
    }

    const draw=(now:number)=>{
      const dt=Math.min((now-last)/1000,.032);last=now
      elapsed+=dt*1000
      const t=reduced?elapsed*(5200/duration):elapsed
      const next=phaseFor(t) as typeof phase
      if(next!==phaseName){
        phaseName=next
        setPhase(next)
      }
      ctx.clearRect(0,0,width,height)

      const darkness=t<1000?t/1000:1
      ctx.fillStyle='#050718'
      ctx.fillRect(0,0,width,height)

      const ambient=ctx.createRadialGradient(width*.5,height*.48,0,width*.5,height*.48,Math.max(width,height)*.55)
      ambient.addColorStop(0,`rgba(60,86,190,${.08+.12*darkness})`)
      ambient.addColorStop(1,'rgba(5,7,24,0)')
      ctx.fillStyle=ambient;ctx.fillRect(0,0,width,height)

      for(let i=0;i<particles.length;i++){
        const p=particles[i]
        const drift=t*.00008*p.speed+p.angle
        const x=(width*.5+Math.cos(drift)*width*p.radius*.42)%width
        const y=(height*.48+Math.sin(drift*1.3)*height*p.radius*.32)%height
        ctx.globalAlpha=.18+(i%5)*.07
        ctx.fillStyle=p.shade===0?'#72e7ff':'#9dafff'
        ctx.beginPath();ctx.arc((x+width)%width,(y+height)%height,p.size,0,Math.PI*2);ctx.fill()
      }
      ctx.globalAlpha=1

      if(t>=900){
        const unit=Math.min(height*.42,width*.55)/441
        const cx=width*.45,floor=height*.68
        const enter=Math.min(1,(t-900)/1200)
        const charge=Math.min(1,Math.max(0,(t-2500)/1000))
        const shooting=t>=3500
        const pose:Pose=shooting?'shoot':'idle'
        const img=images[pose],h=POSES[pose].h*unit,w=h*(img.width/img.height||.8)
        // entrance: three hops in from the left, squashing on each landing
        const hop=reduced?0:Math.abs(Math.sin(enter*Math.PI*3))*(1-enter*.4)
        const land=enter<1?1-Math.min(1,hop*3):0
        const crouch=charge>0&&!shooting?charge*.07:0
        const breathe=enter>=1&&!reduced?Math.sin(t/260)*.012:0
        const sy=1-land*.08-crouch+breathe,sx=1+land*.08+crouch
        const recoil=shooting?Math.max(0,1-(t-3500)/300)*18:0
        const shake=charge>0&&!shooting&&!reduced?Math.sin(t/18)*charge*3:0
        const x=(reduced?cx:-w+(cx+w)*(1-(1-enter)**3))+shake-recoil
        const y=floor-hop*height*.11
        const sprite=(dx:number,alpha:number)=>{ctx.save();ctx.globalAlpha=alpha;ctx.translate(x+dx,y);ctx.scale(sx,sy);ctx.drawImage(img,-w/2,-h,w,h);ctx.restore()}
        ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(x,floor,w*.36*(1-hop*.4),9,0,0,Math.PI*2);ctx.fill()
        ctx.imageSmoothingEnabled=false
        if(enter<1&&!reduced){sprite(-60,.12);sprite(-30,.25)}
        const palm={x:x+(HAND.x-.5)*w*sx,y:y-(1-HAND.y)*h*sy}
        const core=shooting?palm:{x,y:y-h*.38}
        if(charge>0){
          ctx.save();ctx.globalCompositeOperation='lighter'
          particles.forEach(p=>{
            const k=(charge*2+p.speed+t*.0009)%1,r=(1-k)*h*.8,a=p.angle+t*.002
            ctx.globalAlpha=k*charge;ctx.fillStyle=p.shade%2?'#82efff':'#b7a8ff'
            ctx.fillRect(core.x+Math.cos(a)*r,core.y+Math.sin(a)*r,p.size*2,p.size*2)
          })
          ctx.restore()
        }
        sprite(0,1)
        if(charge>0){
          const r=h*(shooting?.16:.04+charge*.11)
          const orb=ctx.createRadialGradient(core.x,core.y,0,core.x,core.y,r*2)
          orb.addColorStop(0,'rgba(255,255,255,.95)');orb.addColorStop(.3,'rgba(95,225,255,.6)');orb.addColorStop(1,'rgba(90,80,255,0)')
          ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=orb;ctx.fillRect(core.x-r*2,core.y-r*2,r*4,r*4)
          if(shooting){
            const len=Math.min(1,(t-3500)/170)*(width-palm.x+40),flick=1+Math.sin(t/25)*.12
            for(const [th,c] of [[.2,'rgba(90,120,255,.45)'],[.11,'rgba(110,230,255,.85)'],[.045,'#fff']] as [number,string][]){
              ctx.fillStyle=c;ctx.fillRect(palm.x,palm.y-h*th*flick/2,len,h*th*flick)
            }
          }
          ctx.restore()
        }
        if(t>=4100){
          ctx.fillStyle=`rgba(226,244,255,${Math.sin(Math.PI*Math.min(1,(t-4100)/1100))})`
          ctx.fillRect(0,0,width,height)
        }
      }

      if(elapsed>=duration){
        finish()
        return
      }
      frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
    return()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('resize',resize)
    }
  },[])

  return (
    <div className={`cinematic intro-${phase}`} aria-label="Cinematic introduction">
      <canvas ref={canvas}/>
      <div className="cinematic-vignette"/>
      <button className={`skip-intro${skipping?' is-skipping':''}`} onClick={finish}>SKIP INTRO</button>
      {phase==='darkness'&&<div className="cinematic-mark">DASH</div>}
    </div>
  )
}
