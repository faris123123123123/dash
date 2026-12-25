export const N=8
export type Board=number[] // 0 empty, else color
export type Piece={cells:[number,number][],color:number}
const SHAPES=['#','##','#/#','###','#/#/#','##/##','#./##','.#/##','###/.#.','####','#/#/#/#','#####','##./.##','.##/##.','#../###','###/###/###']
export const toPiece=(s:string,color=1):Piece=>({color,cells:s.split('/').flatMap((r,y)=>[...r].flatMap((c,x)=>c==='#'?[[x,y] as [number,number]]:[]))})
export const fits=(b:Board,p:Piece,x:number,y:number)=>p.cells.every(([dx,dy])=>{const a=x+dx,c=y+dy;return a>=0&&a<N&&c>=0&&c<N&&!b[c*N+a]})
export const canPlace=(b:Board,p:Piece)=>b.some((_,i)=>fits(b,p,i%N,Math.floor(i/N)))
export function nearestPlacement(b:Board,p:Piece,x:number,y:number,maxDistance=1.5){
  if(fits(b,p,x,y))return {x,y}
  let best:{x:number;y:number;distance:number}|null=null
  const width=Math.max(...p.cells.map(([dx])=>dx))+1
  const height=Math.max(...p.cells.map(([,dy])=>dy))+1
  for(let py=0;py<=N-height;py++)for(let px=0;px<=N-width;px++){
    if(!fits(b,p,px,py))continue
    const distance=(px-x)**2+(py-y)**2
    if(distance<=(maxDistance**2)&&(!best||distance<best.distance))best={x:px,y:py,distance}
  }
  return best?{x:best.x,y:best.y}:null
}
export function deal(b:Board,rnd=Math.random):Piece[]{
  const all=SHAPES.map(s=>toPiece(s))
  const pick=(l:Piece[])=>({...l[Math.floor(rnd()*l.length)],color:1+Math.floor(rnd()*4)})
  const ok=all.filter(p=>canPlace(b,p))
  const playable=ok.length?ok:all
  return [pick(playable),pick(playable),pick(all)]
}
export function place(b:Board,p:Piece,x:number,y:number,combo:number){
  if(!fits(b,p,x,y))return null
  const placed=[...b]
  p.cells.forEach(([dx,dy])=>placed[(y+dy)*N+x+dx]=p.color)
  const idx=[...Array(N).keys()]
  const rows=idx.filter(r=>idx.every(c=>placed[r*N+c]))
  const cols=idx.filter(c=>idx.every(r=>placed[r*N+c]))
  const hit=new Set<number>()
  rows.forEach(r=>idx.forEach(c=>hit.add(r*N+c)))
  cols.forEach(c=>idx.forEach(r=>hit.add(r*N+c)))
  const lines=rows.length+cols.length
  const next=lines?combo+1:0
  const points=p.cells.length+hit.size*10*Math.max(1,lines)*Math.max(1,next)
  return {placed,board:placed.map((v,i)=>hit.has(i)?0:v),rows,cols,hit,points,combo:next}
}
