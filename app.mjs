import {demos,profile,score,encode,decode,github} from './profile.mjs'
import {trophy} from './trophy.mjs'
import {poster,sky,metrics} from './poster.mjs'

const $=s=>document.querySelector(s)
const render=trophy($('#art')), form=$('#custom'), message=$('#message'),feedback=$('#feedback')
let data=demos[0],zh=false,yaw=0,pitch=0,request
const tr=(en,cn)=>zh?cn:en
const messages={
  offline:['GitHub is unavailable. Try a demo or use Custom.','暂时连不上 GitHub，请试试演示或手填。'],
  limited:['GitHub rate limit reached. Try a demo or use Custom.','GitHub 限流中，请试试演示或手填。'],
  user:['Enter a valid GitHub username.','请输入有效的 GitHub 用户名。'],
  missing:['No matching public account. Check the username.','找不到公开账号，请核对用户名。'],
  partial:['Incomplete GitHub results. Please retry.','GitHub 数据不完整，请重试。'],
  invalid:['Check your handle, language and whole numbers.','请检查昵称、语言和非负整数。']
}
function avatar(p){
  const a=document.createElement('canvas'),c=a.getContext('2d')
  a.className='avatar';a.width=a.height=16
  const id=score(p).id
  c.fillStyle=['#ffd67c','#ff9350','#b69afb','#55e1cb'][id]
  c.fillRect(0,0,16,16);c.fillStyle='#1d1b25'
  const pixels=[
    ['00011000','00111100','01111110','11011011','11111111','01011010'],
    ['01000010','01111110','11111111','10111101','11100111','01000010'],
    ['00111100','01111110','11111111','11011011','11111111','10100101'],
    ['01100110','11111111','01111110','11011011','11011011','01111110']
  ][id]
  pixels.forEach((line,y)=>[...line].forEach((pixel,x)=>{if(pixel==='1')c.fillRect(x*2,3+y*2,2,2)}))
  return a
}
function node(tag,t){const el=document.createElement(tag);el.textContent=t;return el}
function draw(){render(score(data).color,yaw,pitch,score(data).id)}
function reset(){yaw=pitch=0;draw()}
function clearFeedback(){feedback.textContent='';$('#link').hidden=true}
function display(p,fill=true){
  data=p
  clearFeedback()
  message.textContent=''
  if(fill) for(const [key,v] of Object.entries(p)) form.elements.namedItem(key).value=v
  const {color,title,roast}=score(p,zh)
  $('.card').style.setProperty('--accent',color)
  sky($('#sky').getContext('2d'),1200,1200,color,600,405,540)
  $('#handle').replaceChildren(avatar(p),node('b','@'+p.name))
  $('h2').textContent=title
  $('#roast').textContent=roast
  $('#stats').replaceChildren(...metrics(p,zh).map(([k,v])=>{
    const box=document.createElement('div'),value=node('strong',v)
    if(v.length>8)value.className='long'
    box.append(value,node('span',k));return box
  }))
  Array.from($('#demos').children).forEach((b,i)=>b.setAttribute('aria-pressed',p===demos[i]))
  reset()
}
function translate(){
  document.documentElement.lang=zh?'zh-CN':'en'
  for(const el of document.querySelectorAll('[data-zh]')){
    el.dataset.en??=el.textContent
    el.textContent=tr(el.dataset.en,el.dataset.zh)
  }
  $('#username').placeholder=tr('GitHub username','GitHub 用户名')
  $('#username').ariaLabel=$('#username').placeholder
  $('#art').ariaLabel=tr('Rotate trophy with drag or arrow keys','拖动或用方向键旋转奖杯')
  $('#reset').ariaLabel=$('#reset').title=tr('Reset rotation','重置角度')
  $('#size').ariaLabel=tr('Poster dimensions','海报尺寸')
}
function stop(){
  request?.abort();request=null
  $('#lookup button').disabled=false
  message.textContent=''
}
function mode(manual){
  stop()
  form.hidden=!manual;$('#lookup').hidden=manual
  $('#git').setAttribute('aria-pressed',!manual)
  $('#manual').setAttribute('aria-pressed',manual)
}
function reveal(){
  if(matchMedia('(max-width:840px)').matches) $('#preview').scrollIntoView()
}
for(const p of demos){
  const button=node('button',p.name)
  button.prepend(avatar(p))
  button.onclick=()=>{stop();display(p);reveal()}
  $('#demos').append(button)
}
$('#info').onclick=()=>$('dialog').showModal()
$('#manual').onclick=()=>mode(true)
$('#git').onclick=()=>mode(false)
$('#locale').onclick=()=>{stop();zh=!zh;translate();display(data,false)}
$('#size').onchange=clearFeedback
$('#username').oninput=stop
$('#lookup').onsubmit=async e=>{
  e.preventDefault()
  stop()
  const current=request=new AbortController()
  $('#lookup button').disabled=true
  message.textContent=tr('Reading public GitHub activity…','正在查询 GitHub 公开数据…')
  try{
    const result=await github($('#username').value.trim(),AbortSignal.any([current.signal,AbortSignal.timeout(15000)]))
    if(current===request){display(result);reveal()}
  }catch(err){
    if(current===request)message.textContent=tr(...(messages[err.message]||messages.offline))
  }finally{
    if(current===request){request=null;$('#lookup button').disabled=false}
  }
}
function customize(){
  try{display(profile(Object.fromEntries(new FormData(form))),false);return true}
  catch{message.textContent=tr(...messages.invalid);return false}
}
form.oninput=customize
form.onsubmit=e=>{e.preventDefault();if(customize())reveal()}

const art=$('#art')
let drag
art.onpointerdown=e=>{art.setPointerCapture(e.pointerId);drag=e}
function rotate(dx,dy){
  yaw+=dx;pitch=Math.max(-.8,Math.min(.8,pitch+dy));draw()
}
art.onpointermove=e=>{
  if(drag?.pointerId!==e.pointerId)return
  rotate((e.clientX-drag.clientX)*.012,(e.clientY-drag.clientY)*.009)
  drag=e
}
art.onlostpointercapture=()=>{drag=null}
art.onkeydown=e=>{
  const move={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key]
  if(move){e.preventDefault();rotate(...move)}
}
$('#reset').onclick=reset
$('#copy').onclick=async()=>{
  clearFeedback()
  const url=new URL(location.pathname,location.origin)
  url.hash=encode(data,zh)
  try{
    await navigator.clipboard.writeText(url.href)
    feedback.textContent=tr('Link copied!','链接已复制！')
  }catch{
    const link=$('#link');link.hidden=false;link.value=url.href;link.select()
    feedback.textContent=tr('Copy the selected link below.','请复制下方已选中的链接。')
  }
}
$('#save').onclick=async()=>{
  clearFeedback()
  const wide=$('#size').selectedIndex===1
  try{
    await document.fonts.ready
    const canvas=document.createElement('canvas')
    poster(canvas,art,data,zh,wide)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download='DevWrapped-2026-'+canvas.width+'x'+canvas.height+'.png'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    feedback.textContent=tr('PNG ready','海报已生成')+' · '+canvas.width+' × '+canvas.height
  }catch{feedback.textContent=tr('PNG export failed. Please retry.','导出失败，请重试。')}
}
function restore(){
  stop()
  try{
    const saved=location.hash?decode(location.hash):{data:demos[0],zh:false}
    zh=saved.zh;translate();display(saved.data)
    if(location.hash)reveal()
  }catch{
    translate();display(demos[0])
    message.textContent=tr('Invalid link. Showing a demo.','链接无效，已展示演示账号。')
  }
}
window.onhashchange=restore
restore()
