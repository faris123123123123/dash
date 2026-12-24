// Transparent poses cut from public/faris.gif. h = source height, so every pose keeps one scale.
export const POSES={
  idle:{src:'/faris/idle.png',h:417},
  shoot:{src:'/faris/shoot.png',h:441},
  cheer:{src:'/faris/cheer.png',h:405},
  warn:{src:'/faris/warn.png',h:498},
  win:{src:'/faris/win.png',h:464},
}
export type Pose=keyof typeof POSES
// palm of the shoot pose, as a fraction of its width and height
export const HAND={x:.92,y:.515}
export const images=Object.fromEntries(Object.entries(POSES).map(([k,p])=>{
  const i=new Image();i.src=p.src;return [k,i]
})) as Record<Pose,HTMLImageElement>
