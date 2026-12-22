import {score} from './profile.mjs'
export function metrics(p,zh){
  return [p.commits,p.repos,p.stars,p.language].map((v,i)=>[
    (zh?['年度提交','仓库','获星','主力语言']:['Commits','Repos','Stars','Top language'])[i],v.toLocaleString('en-US')
  ])
}
export function sky(c,w,h,color,x,y,r){
  c.fillStyle='#111017';c.fillRect(0,0,w,h)
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+'7d');g.addColorStop(.53,color+'24');g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=1;i<=225;i++){
    const a=x+Math.sin(i*132.427)*w*.49,b=y+Math.cos(i*i*12.34)*r*.92
    if(b>y+.72*r || (w>h && a>w*.52)) continue
    c.fillStyle=i%5?'#ffffff66':color
    c.fillRect(a,b,i%3+1,i%3+1)
    if(i%16===0){c.fillRect(a-7,b,16,2);c.fillRect(a,b-7,2,16)}
  }
}
export function poster(canvas,art,p,zh,wide){
  const w=canvas.width=wide?1200:1080,h=canvas.height=wide?630:1350
  const c=canvas.getContext('2d'),{title,roast,color}=score(p,zh)
  sky(c,w,h,color,wide?310:540,wide?290:435,wide?395:540)
  function label(t,x,y,size,max,ink='white',weight=700,align='center'){
    c.fillStyle=ink;c.textAlign=align
    c.font=weight+' '+size+'px Space, Inter, sans-serif'
    c.fillText(t,x,y,max)
  }
  const mid=wide?876:540
  label('@'+p.name,54,74,34,w-315,'white',700,'left')
  label('/ 2026',w-54,74,32,175,color,700,'right')
  c.drawImage(art,wide?8:28,wide?72:83,wide?600:1024,wide?450:768)
  label(title,mid,wide?237:958,wide?48:80,wide?525:980,color)
  label(roast,mid,wide?295:1037,wide?23:34,wide?538:960,'#f6f4fa',500)
  const cell=wide?136:245
  metrics(p,zh).forEach(([k,v],i)=>{
    const x=mid+(i-1.5)*cell
    label(v,x,wide?401:1164,wide?29:43,cell-12)
    label(k,x,wide?435:1212,wide?18:25,cell-6,'#c5bfcc',500)
  })
  c.fillStyle='#ffffff42';c.fillRect(54,h-98,w-108,2)
  label('Made with DevWrapped',54,h-40,26,w-108,color,700,'left')
  const host=globalThis.location?.hostname
  if(host?.endsWith('.pages.dev')) label(host,w-54,h-40,23,w-480,'white',500,'right')
}
