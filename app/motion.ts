import {useEffect,useRef,useState,RefObject} from 'react'
import {drinks,findDrink,recipeIndex} from './catalogue'
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const decoded=new Map<string,Promise<HTMLImageElement>>()
function preload(src:string){
 const ready=decoded.get(src)
 if(ready)return ready
 const img=new Image()
 img.src=src
 const pending=img.decode().catch(()=>decoded.delete(src)).then(()=>img)
 decoded.set(src,pending)
 return pending
}
function decode(i:number){
 const d=drinks[i]
 return Promise.all([d.art,'/pours/'+d.wave+'.webp',...d.pieces.map(p=>p.src)].map(preload))
}
export function useMotion(root:RefObject<HTMLElement>,active:number,setActive:(i:number)=>void){
 const advance=useRef<(n:number)=>void>(()=>{})
 const memory=useRef([0,4]), request=useRef<(i:number,dir?:number,automatic?:boolean,signal?:AbortSignal)=>void>(()=>{})
 const [paused,pause]=useState(false)
 const restart=useRef(()=>{})
 const [intro,start]=useState(false),[previous,prior]=useState<number|null>(null),[reverse,back]=useState(false)
 const skip=()=>start(false)
 useEffect(()=>{
  const el=root.current!, area=el.querySelector<HTMLElement>('.swipe')!
  let alive=true,current=0,target=0,version=0,timer=0,opening=0
  let settled=Promise.resolve(),release=()=>{}
  function finish(){
   clearTimeout(timer)
   release()
   if(alive)prior(null)
  }
  function onEnd(event:AnimationEvent){
   if(event.animationName==='surge')finish()
  }
  el.addEventListener('animationend',onEnd)
  const commit=(i:number)=>{memory.current[drinks[i].collection]=i;current=i;setActive(i)}
  request.current=async(i,dir,automatic=false,signal)=>{
   if(!automatic){skip();restart.current()}
   const direction=dir??i-target
   target=i
   const id=++version
   if(i===current)return
   await Promise.all([decode(i),settled])
   if(!alive||version!==id)return
   if(signal?.aborted){target=current;return}
   if(!reduced()){
    settled=new Promise<void>(resolve=>{release=resolve})
    prior(current);back(direction<0)
    timer=window.setTimeout(finish,1200)
   }
   else prior(null)
   commit(i)
   const url='#drink/'+drinks[i].slug
   if(automatic)history.replaceState(null,'',url)
   else history.pushState(null,'',url)
  }
  advance.current=step
  const sync=()=>{
   skip()
   version++;finish();restart.current()
   if(location.hash&&!location.hash.startsWith('#drink/')&&recipeIndex(location.hash)===-1){target=current;return}
   target=findDrink(location.hash);commit(target)
   if(location.hash.startsWith('#drink/'))window.scrollTo(0,0)
  }
  sync()
  try{
   if(!location.hash&&!sessionStorage.getItem('club-intro')&&!reduced()){
    start(true)
    opening=window.setTimeout(skip,5650)
   }
  }catch{}
  const key=(e:KeyboardEvent)=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||window.scrollY>area.clientHeight*.7)return
   if((e.target as HTMLElement)?.closest('input,textarea,select,button,a,[contenteditable]'))return
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  }
  const move=(e:PointerEvent)=>{
   if(e.pointerType!=='mouse'||reduced())return
   area.style.setProperty('--x',((e.clientX/innerWidth-.5)*22)+'px')
   area.style.setProperty('--y',((e.clientY/innerHeight-.5)*18)+'px')
  }
  window.addEventListener('keydown',key)
  window.addEventListener('hashchange',sync)
  window.addEventListener('popstate',sync)
  area.addEventListener('pointermove',move)
  let dispose=()=>{}
  Promise.all([import('gsap'),import('gsap/Draggable'),import('gsap/ScrollTrigger')]).then(([{gsap},{Draggable},{ScrollTrigger}])=>{
   if(!alive)return
   gsap.registerPlugin(Draggable,ScrollTrigger)
   const proxy=document.createElement('div')
   const drag=Draggable.create(proxy,{trigger:area,type:'x',allowNativeTouchScrolling:true,
    onDragEnd(){if(Math.abs(this.x)>35)step(this.x>0?-1:1);gsap.set(proxy,{x:0});this.update()}})[0]
   const ctx=gsap.context(()=>{
    if(!reduced())gsap.fromTo('.macro img',{yPercent:-16,scale:1.2},{yPercent:16,scale:1.65,ease:'none',scrollTrigger:{trigger:'.macro',start:'top bottom',end:'bottom top',scrub:true}})
   },el)
   dispose=()=>{ctx.revert();drag.kill()}
  })
  return ()=>{alive=false;dispose();clearTimeout(opening);finish();el.removeEventListener('animationend',onEnd);window.removeEventListener('keydown',key);window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync);area.removeEventListener('pointermove',move)}
  function step(n:number){request.current((target+n+8)%8,n)}
 },[root,setActive])
 useEffect(()=>{
  const hero=root.current!.querySelector<HTMLElement>('.hero')!
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let timer=0,visible=false,touching=false
  let pending:AbortController|undefined
  function schedule(){
   pending?.abort()
   clearTimeout(timer)
   if(!visible||touching||paused||intro||motion.matches||document.hidden)return
   timer=window.setTimeout(()=>{
    if(hero.querySelector('nav.expanded,:focus-visible:not(.autoplay)')||hero.matches(':active')){schedule();return}
    pending=new AbortController()
    request.current((active+1)%drinks.length,1,true,pending.signal)
   },6000)
  }
  restart.current=schedule
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.42;schedule()},{threshold:[0,.42]})
  observer.observe(hero)
  const down=()=>{touching=true;schedule()}
  const up=()=>{if(touching){touching=false;schedule()}}
  hero.addEventListener('pointerdown',down)
  window.addEventListener('pointerup',up)
  window.addEventListener('pointercancel',up)
  window.addEventListener('blur',up)
  document.addEventListener('visibilitychange',schedule)
  motion.addEventListener('change',schedule)
  return ()=>{
   pending?.abort();clearTimeout(timer);observer.disconnect()
   hero.removeEventListener('pointerdown',down)
   window.removeEventListener('pointerup',up)
   window.removeEventListener('pointercancel',up)
   window.removeEventListener('blur',up)
   document.removeEventListener('visibilitychange',schedule)
   motion.removeEventListener('change',schedule)
  }
 },[active,paused,intro,root])
 useEffect(()=>{if(intro)try{sessionStorage.setItem('club-intro','1')}catch{}},[intro])
 useEffect(()=>{
  if(!(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData){
   decode((active+1)%8);decode((active+7)%8);decode(active<4?4:0)
  }
  const rail=root.current?.querySelector('.rail')
  const btn=rail?.children[active] as HTMLElement
  if(rail&&btn)rail.scrollTo({left:btn.offsetLeft-rail.clientWidth/2+btn.clientWidth/2,behavior:reduced()?'instant':'smooth'})
 },[active,root])
 return {memory,intro,previous,reverse,skip,paused,togglePlay:()=>pause(p=>!p),choose:(i:number)=>request.current(i),step:(n:number)=>advance.current(n)}
}
