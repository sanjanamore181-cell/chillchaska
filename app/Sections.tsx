import {useEffect,useState,useRef} from 'react'
import {Recipe,choices,drinks,ingredient,collections,summary} from './catalogue'
import Glass from './Glass'
import {ArrowUpRight} from 'lucide-react'

type BuilderProps={recipe:Recipe,name:string,selected:string,change:(r:Recipe)=>void,reset:()=>void,reload:()=>void}
export function Builder({recipe,name,selected,change,reset,reload}:BuilderProps){
 return <section id="build" className="paper duo">
 <div className="preview"><Glass recipe={recipe}/><p aria-live="polite">{summary(recipe)}</p></div>
 <div><span className="kicker">Your recipe · {name}</span><h2>Build Your Own Pour</h2>
 {(Object.keys(choices) as (keyof typeof choices)[]).map(key=><fieldset key={key}><legend>{key}</legend>
 {choices[key].map(option=><button key={option} aria-pressed={recipe[key]===option} onClick={()=>change({...recipe,[key]:option})}>{option}</button>)}</fieldset>)}
 <label>Sweetness · {recipe.sweetness}%<input type="range" value={recipe.sweetness} step={5} onChange={e=>change({...recipe,sweetness:Number(e.target.value)})}/></label>
 <div className="buttons"><a className="action" href="#pour">Try pouring ↓</a><button onClick={reset}>Reset</button><button onClick={reload}>Load {selected}</button></div>
 <a href="/customize" className="studio">Build a drink in 3D <ArrowUpRight size={18}/></a></div>
 </section>
}

export function Story(){
 const stories=[
 {title:'From Leaf to Latte',pieces:[0,1,14,10],steps:['Green tea leaves','Milled to a fine powder','Whisked with water','Folded into cold milk']},
 {title:'From Bean to Bliss',pieces:[6,12,13,10],steps:['Roasted coffee beans','Ground for espresso','Extracted under pressure','Poured over milk and ice']}]
 return <section id="story"><div className="paper roots"><h2>Our Story</h2><p>ChillChaska is a cold drinks bar in Virar East. We make milkshakes, muddle mint for mojitos and layer each drink to order. You choose the glass, the flavour and how much ice goes in.</p><a href="mailto:chillchaska07@gmail.com">chillchaska07@gmail.com</a></div>{stories.map(s=><div className="paper" key={s.title}><h2>{s.title}</h2><div>{s.steps.map((line,i)=><figure key={line}><img loading="lazy" src={ingredient(s.pieces[i])} alt=""/><figcaption>{line}</figcaption></figure>)}</div></div>)}</section>
}

export function Hold({recipe}:{recipe:Recipe}){
 const [flow,set]=useState(false),[percent,display]=useState(0)
 const value=useRef(0),container=useRef<HTMLDivElement>(null)
 const pause=()=>set(false)
 function play(){
  if(value.current>=1)return
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){value.current=Math.min(1,value.current+.25);display(value.current*100)}
  else set(true)
 }
 useEffect(()=>{
  if(!flow)return
  const t=performance.now(),from=value.current
  const el=container.current!.querySelector('svg')!
  let raf=0,last=0
  function tick(now:number){
   const p=value.current=Math.min(1,from+Math.max(0,now-t)/4000)
   el.style.setProperty('--level',(1-p)*326+'px')
   el.style.setProperty('--swirl',(1-p)*-110+'px')
   if(now-last>100||p===1){display(Math.floor(p*100));last=now}
   if(p===1)pause()
   else raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
  const observer=new IntersectionObserver(([item])=>{if(!item.isIntersecting)pause()})
  observer.observe(container.current!.closest('section')!)
  window.addEventListener('blur',pause)
  document.addEventListener('visibilitychange',pause)
  return ()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',pause)}
 },[flow])
 return <section id="pour" className="paper duo">
 <div className="preview" ref={container}><Glass recipe={recipe} progress={value.current} flow={flow}/></div>
 <div><span className="kicker">{recipe.base}</span><h2>Hold to Pour</h2><p>{summary(recipe)}</p>
 <progress aria-label="Glass fill" value={percent} max="100"/><output>{percent===100?'Full glass':percent+'%'}</output>
 <div className="buttons">
 <button className="action hold" disabled={percent===100} onPointerDown={e=>{if(e.isPrimary&&e.button===0){e.currentTarget.setPointerCapture(e.pointerId);play()}}}
 onPointerCancel={pause} onPointerUp={pause} onLostPointerCapture={pause} onBlur={pause}
 onKeyDown={e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)play()}}}
 onKeyUp={e=>{if([' ','Enter'].includes(e.key))pause()}}>Hold to Pour</button>
 <button disabled={percent===100} onClick={flow?pause:play}>{flow?'Pause':percent?'Resume':'Tap to start'}</button>
 <button onClick={()=>{pause();value.current=0;display(0)}}>Reset</button></div>
 <p className="help">Hold the button, Space or Enter. Release to pause.</p>
 </div></section>
}
export function Mood({show}:{show:(i:number)=>void}){
 const [group,pick]=useState(0),[index,result]=useState(-1)
 const d=drinks[index]
 return <section id="mood" className="paper duo" style={{backgroundColor:d?.bg??'#eadfcc'}}>
 <div><span className="kicker">Drink finder</span><h2>Pick Your Mood</h2>
 <fieldset><legend>Collection</legend>{collections.map((c,i)=><button key={c} aria-pressed={group===i} onClick={()=>{pick(i);result(-1)}}>{c}</button>)}</fieldset>
 <fieldset><legend>What sounds good?</legend>{drinks.map((item,i)=>item.collection===group&&<button key={i} aria-pressed={i===index} onClick={()=>result(i)}>{item.mood}</button>)}</fieldset>
 <div aria-live="polite">{d&&<><h3>{d.name}</h3><p>{d.description}</p><div className="buttons"><button className="action" onClick={()=>show(index)}>View in Hero ↗</button><button onClick={()=>result(-1)}>Try again</button></div></>}</div>
 </div><img className="pick" loading="lazy" src={d?.art??drinks[group*4].art} alt={d?.alt??drinks[group*4].alt}/></section>
}
