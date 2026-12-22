import * as T from './vendor/three.module.min.js'

const tau=Math.PI*2
export function trophy(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
  if(!gl) return flat(canvas)
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  renderer.setSize(1200,900,false)
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-3,3,2.25,-2.25,.1,50)
  camera.position.set(0,2,12)
  camera.lookAt(0,0,0)
  const root=new T.Group(), jewel=new T.Group()
  scene.add(root)
  root.add(jewel)
  jewel.position.y=.36
  function mesh(parent,geo,mat,x=0,y=0,z=0){
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }

  // Studio strips reflected in the polished bands.
  const env=document.createElement('canvas')
  env.width=1024; env.height=512
  const c=env.getContext('2d')
  c.fillStyle='#191526'; c.fillRect(0,0,1024,512)
  for(const [x,y,w,h,color] of [
    [0,0,1024,110,'#fff4dc'],[0,150,1024,30,'#c5cafe'],[0,320,1024,100,'#696080'],
    [50,80,110,320,'white'],[292,32,20,370,'white'],[510,95,160,300,'#fff6e3'],
    [720,80,40,380,'white'],[910,170,40,200,'#fff']]){
    c.fillStyle=color; c.fillRect(x,y,w,h)
  }
  scene.environment=new T.CanvasTexture(env)
  scene.environment.mapping=T.EquirectangularReflectionMapping
  scene.environment.colorSpace=T.SRGBColorSpace
  scene.environmentIntensity=1.7
  const metal=(color,roughness=.2,metalness=.85)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const dark=metal(0x34303f),silver=metal(0xffefdb),gold=metal(0xffffff,.16),amber=metal(0xffffff,.23,.48)
  const light=new T.MeshBasicMaterial({color:0xfff8d6})
  const neon=new T.MeshBasicMaterial()
  function lamp(x,y,z,strength,color){
    const l=new T.DirectionalLight(color,strength)
    l.position.set(x,y,z); scene.add(l)
  }
  lamp(-4,5,3,3.5,0xffffff); lamp(5,1,-2,4,0xffebce); lamp(2,-3,2,1.3,0xffddbb)
  function ring(parent,r,t,mat,y=0){
    return mesh(parent,new T.TorusGeometry(r,t,12,144),mat,0,y)
  }
  for(const [y,top,bottom,h,mat] of [
    [-1.93,1.12,1.02,.12,dark],[-1.85,1.14,1.14,.055,gold],[-1.74,1.08,1.13,.16,dark],
    [-1.63,1.09,1.09,.045,silver],[-1.56,.94,1.07,.10,gold],[-1.48,.86,.91,.08,dark],
    [-1.39,.38,.66,.11,gold],[-1.2,.21,.38,.28,dark],[-1.04,.32,.24,.08,gold]]){
    mesh(root,new T.CylinderGeometry(top,bottom,h,96),mat,0,y)
  }
  for(const [y,r,mat] of [[-1.81,1.13,neon],[-1.51,.94,light],[-1.42,.76,neon],[-1.406,.54,light],[-1.015,.33,neon]]){
    ring(root,r,.014,mat,y).rotation.x=Math.PI/2
  }
  const tick=new T.BoxGeometry(.014,.082,.024)
  for(let i=0;i<96;i++){
    const a=i*tau/96
    mesh(root,tick,i%4?gold:light,1.11*Math.sin(a),-1.74,1.11*Math.cos(a)).rotation.y=a
  }
  const sphere=new T.SphereGeometry(1,32,20)
  function orb(parent,x,y,r,mat,z=0){
    mesh(parent,sphere,mat,x,y,z).scale.setScalar(r)
  }
  // Inclined orbits surround the cut crystal.
  const orbits=[]
  for(const [tilt,roll,r,width,mat,angle] of [
    [1.03,.43,2.23,.047,gold,2.95],[1.12,-.54,1.96,.032,silver,0.1],
    [.48,.1,1.42,.065,gold,1.03]]){
    const orbit=new T.Group()
    orbit.rotation.set(tilt,0,roll,'ZXY')
    jewel.add(orbit);orbits.push(orbit)
    ring(orbit,r,width,mat)
    ring(orbit,r+.085,.012,neon)
    ring(orbit,r-.045,.009,light)
    orb(orbit,r*Math.cos(angle),r*Math.sin(angle),.136,gold)
    orb(orbit,-r*Math.cos(angle),-r*Math.sin(angle),.078,light)
  }
  const gem=new T.Group()
  jewel.add(gem)
  gem.rotation.x=-.16
  const sides=6
  const contours=[[.08,-1.02],[1.03,-.32],[1.14,.13],[.84,.69],[.72,.72]]
  const points=[]
  for(const [j,[r,z]] of contours.entries()){
    for(let i=0;i<sides;i++){
      const a=tau*i/sides+(j===2?.4:0)
      points.push(new T.Vector3(Math.sin(a)*r,Math.cos(a)*r,z))
    }
  }
  const faces=[]
  for(let k=0;k<points.length-sides;k++){
    const b=k%sides===5?k-5:k+1
    for(const n of [k,k+sides,b,b,k+sides,b+sides]) faces.push(...points[n].toArray())
  }
  const cut=new T.BufferGeometry()
  cut.setAttribute('position',new T.Float32BufferAttribute(faces,3))
  cut.computeVertexNormals()
  amber.side=T.DoubleSide
  mesh(gem,cut,amber)
  gem.add(new T.LineSegments(new T.EdgesGeometry(cut,5),new T.LineBasicMaterial({color:0xffedd2,transparent:true,opacity:.56})))
  const plate=mesh(gem,new T.CylinderGeometry(.73,.76,.06,6),dark,0,0,.72)
  plate.rotation.x=Math.PI/2
  const bevel=mesh(gem,new T.RingGeometry(.685,.727,6),gold,0,0,.755)
  bevel.rotation.z=Math.PI/2
  const shape=new T.Shape()
  shape.moveTo(-.22,-.2); shape.lineTo(-.43,0); shape.lineTo(-.22,.2)
  shape.lineTo(-.17,.145); shape.lineTo(-.33,0); shape.lineTo(-.17,-.145); shape.closePath()
  const chevron=new T.ExtrudeGeometry(shape,{depth:.045,bevelThickness:.014,bevelSize:.012,bevelSegments:2})
  for(const sign of [1,-1]) mesh(gem,chevron,light,0,0,.765).rotation.z=sign<0?Math.PI:0
  mesh(gem,new T.BoxGeometry(.09,.62,.065),neon,0,0,.79).rotation.z=-.29
  return (color,yaw,pitch,id)=>{
    orbits[0].rotation.z=[.25,.43,-.15,.71][id]
    orbits[1].rotation.z=[-.15,-.54,.87,-.22][id]
    orbits[2].rotation.x=[.15,.48,-.32,.1][id]
    gold.color.set(color).lerp(new T.Color(0xffe6c1),.29)
    amber.color.set(color).multiplyScalar(.85); amber.emissive.set(color).multiplyScalar(.21)
    neon.color.set(color)
    root.rotation.set(pitch,yaw,0,'YXZ')
    renderer.render(scene,camera)
  }
}

// Keep a draggable illustration and PNG export on devices without WebGL 2.
function flat(canvas){
  canvas.width=1200;canvas.height=900
  const c=canvas.getContext('2d')
  c.translate(600,380)
  return (color,yaw,pitch)=>{
    c.clearRect(-600,-380,1200,900)
    const g=c.createLinearGradient(-280,-210,230,210)
    for(const [i,s] of ['white',color,'#462547',color,'#fff3ba',color].entries())g.addColorStop(i/5,s)
    for(const [y,r] of [[360,220],[325,208],[292,146],[260,80]]){
      c.beginPath(); c.ellipse(0,y,r,r*.22,0,0,tau)
      c.fillStyle='#191626';c.fill();c.strokeStyle=g;c.lineWidth=15;c.stroke()
    }
    for(const i of [0,1,2]){
      c.beginPath();c.ellipse(0,0,420-i*66,120+i*57+pitch*90,.42-i*.9+yaw,0,tau)
      c.strokeStyle=g;c.lineWidth=14;c.stroke()
      const a=yaw+.42-i*.9
      c.fillStyle=g;c.beginPath();c.arc((420-i*66)*Math.cos(a),(420-i*66)*Math.sin(a),24,0,tau);c.fill()
    }
    for(const r of [222,154]){
      c.beginPath()
      for(let i=0;i<6;i++) c.lineTo(r*Math.sin(i*tau/6),r*Math.cos(i*tau/6))
      c.closePath();c.fillStyle=r===222?g:'#1b1421';c.fill();c.strokeStyle='#ffe6bb';c.lineWidth=4;c.stroke()
    }
    c.fillStyle='white';c.font='bold 110px monospace';c.textAlign='center';c.fillText('</>',0,32)
  }
}
