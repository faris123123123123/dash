import {expect,test} from 'vitest'
import {place,toPiece,N} from './logic'
const empty=()=>Array(64).fill(0)
test('invalid placement',()=>expect(place(empty(),toPiece('##'),7,0,0)).toBeNull())
test('cross clear counts intersection once',()=>{
  const b=empty();for(let i=0;i<N;i++){b[4*N+i]=1;b[i*N+5]=1}b[4*N+5]=0
  const r=place(b,toPiece('#'),5,4,0)!
  expect([r.rows,r.cols,r.hit.size]).toEqual([[4],[5],15])
  expect(r.points).toBe(1+15*10*2)
  expect(r.board.every(v=>!v)).toBe(true)
})
test('2 rows + 2 cols together',()=>{
  const b=empty().map((_,i)=>[0,1].includes(i%N)||Math.floor(i/N)<2?1:0)
  ;[0,1,8,9].forEach(i=>b[i]=0)
  const r=place(b,toPiece('##/##'),0,0,0)!
  expect([r.rows.length,r.cols.length,r.hit.size]).toEqual([2,2,28])
})
