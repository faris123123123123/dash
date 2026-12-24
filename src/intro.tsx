import {useEffect,useRef,useState} from 'react'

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

      if(t>=1000){
        const reveal=Math.min(1,(t-1000)/700)
        const charge=t>=2500?Math.min(1,(t-2500)/1000):0
        const cx=width*.5,cy=height*.46
        const scale=reduced?1:.88+reveal*.12

        ctx.save()
        ctx.translate(cx,cy)
        ctx.scale(scale,scale)
        ctx.translate(-cx,-cy)
        const glow=ctx.createRadialGradient(cx,cy,20,cx,cy,Math.max(120,Math.min(width,height)*.28))
        glow.addColorStop(0,`rgba(79,216,255,${.18+charge*.48})`)
        glow.addColorStop(.55,`rgba(100,94,255,${.08+charge*.18})`)
        glow.addColorStop(1,'rgba(0,0,0,0)')
        ctx.fillStyle=glow;ctx.fillRect(cx-180,cy-180,360,360)
        ctx.restore()

        if(t>=2500){
          ctx.save()
          ctx.translate(cx,cy)
          ctx.globalCompositeOperation='lighter'
          particles.forEach(p=>{
            const target=t*.001*p.speed+p.angle
            const radius=(1-charge)*Math.min(width,height)*.42+charge*12
            const px=Math.cos(target)*radius*p.radius/Math.max(p.radius,.12)
            const py=Math.sin(target*1.15)*radius*p.radius/Math.max(p.radius,.12)
            ctx.globalAlpha=.35+charge*.55
            ctx.fillStyle=p.shade%2?'#82efff':'#b7a8ff'
            ctx.beginPath();ctx.arc(px,py,p.size*(1+charge),0,Math.PI*2);ctx.fill()
          })
          ctx.strokeStyle=`rgba(111,226,255,${.15+charge*.55})`
          ctx.lineWidth=2
          ctx.beginPath();ctx.arc(0,0,70+charge*22,0,Math.PI*2);ctx.stroke()
          ctx.beginPath();ctx.arc(0,0,48+charge*34,Math.PI*.1,Math.PI*1.9);ctx.stroke()
          ctx.restore()
        }

        if(t>=3500){
          const blast=Math.min(1,(t-3500)/180)
          const laserStartX=cx+Math.min(82,width*.09)
          const laserStartY=cy-18
          const spread=150+blast*Math.max(width,height)*.9
          ctx.save()
          ctx.translate(t%80<4&&!reduced?((t%40)-20)*.12:0,0)
          ctx.globalCompositeOperation='lighter'
          ctx.strokeStyle=`rgba(110,230,255,${.18+blast*.45})`
          ctx.lineWidth=34*blast+12
          ctx.beginPath();ctx.moveTo(laserStartX,laserStartY);ctx.lineTo(laserStartX+spread,laserStartY-12);ctx.stroke()
          ctx.strokeStyle=`rgba(205,170,255,${.35+blast*.4})`
          ctx.lineWidth=14*blast+4
          ctx.beginPath();ctx.moveTo(laserStartX,laserStartY);ctx.lineTo(laserStartX+spread,laserStartY-12);ctx.stroke()
          ctx.strokeStyle='#efffff'
          ctx.lineWidth=3+blast*5
          ctx.beginPath();ctx.moveTo(laserStartX,laserStartY);ctx.lineTo(laserStartX+spread,laserStartY-12);ctx.stroke()
          ctx.restore()
        }

        if(t>=4000){
          const transition=(t-4000)/1200
          const sweep=Math.min(1,transition*1.35)
          ctx.save()
          ctx.globalCompositeOperation='lighter'
          ctx.fillStyle=`rgba(218,238,255,${Math.sin(Math.PI*Math.min(1,transition))*0.95})`
          ctx.fillRect(0,0,width* Math.min(1,sweep*1.25),height)
          const fade=Math.max(0,1-Math.max(0,transition-.7)/.3)
          ctx.fillStyle=`rgba(230,248,255,${fade*.45})`
          ctx.fillRect(width*.78*Math.sin(Math.min(1,sweep)*Math.PI*.5),0,width*.22,height)
          ctx.restore()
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
      <div className="cinematic-faris" aria-hidden="true"/>
      <div className="cinematic-vignette"/>
      <button className={`skip-intro${skipping?' is-skipping':''}`} onClick={finish}>SKIP INTRO</button>
      {phase==='darkness'&&<div className="cinematic-mark">DASH</div>}
    </div>
  )
}
