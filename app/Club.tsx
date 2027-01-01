'use client'
import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,ArrowDownRight,Menu,X,ChevronDown,Pause,Play,ArrowUpRight} from 'lucide-react'
import {drinks,collections,number,recipeIndex,Drink} from './catalogue'
import {Builder,Hold,Story,Mood} from './Sections'
import {signatureDrinks,categories} from '../src/lib/drinks.js'
import {brand} from '../src/lib/brand.js'
import Glass from './Glass'
import {useMotion} from './motion'
import './club.css'

const links=[['menu','Menu'],['favourites','Favourites'],['build','Build Your Own'],['story','Our Story'],['mood','Pick Your Mood']]
function Links(){return <>{links.map(([id,label])=><a href={'#'+id} key={id}>{label}</a>)}</>}
function Header(){
 const [open,toggle]=useState(false)
 const trigger=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  if(!open)return
  const closeOutside=(event:Event)=>{
   if(!trigger.current?.parentElement?.contains(event.target as Node))toggle(false)
  }
  const desktop=matchMedia('(min-width:1001px)')
  const close=()=>toggle(false)
  desktop.addEventListener('change',close)
  document.addEventListener('pointerdown',closeOutside)
  document.addEventListener('focusin',closeOutside)
  return ()=>{
   desktop.removeEventListener('change',close)
   document.removeEventListener('pointerdown',closeOutside)
   document.removeEventListener('focusin',closeOutside)
  }
 },[open])
 return <header onKeyDown={e=>{if(open&&e.key==='Escape'){toggle(false);trigger.current?.focus()}}}>
 <a className="word" href="#top">ChillChaska<b aria-hidden="true">.</b></a>
 <button className="hamburger" ref={trigger} aria-label={open?'Close menu':'Open menu'} aria-controls="main-nav" aria-expanded={open} onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button>
 <nav id="main-nav" className={open?'expanded':''} onClick={()=>toggle(false)}><Links/><a href="/customize">Build in 3D <ArrowUpRight size={16}/></a></nav>
 </header>
}
function Art({d,intro}:{d:Drink,intro:boolean}){
 const [failed,setFailed]=useState(false)
 return <div className="campaign" data-drink={d.slug}>
 <h1 style={{fontSize:'min('+Math.min(21,128/d.title.length)+'vw, 32svh)'}}>{d.title}</h1>
 <div className="stage">
 {d.pieces.map(({src,position})=><img key={position} className={'piece '+position} src={src} alt=""/>)}
 <div className="floor"/>
 {!failed&&!intro&&<i className={"ribbon "+d.wave} aria-hidden/>}
 {!failed&&<img className="product" src={d.art} alt={d.alt} onError={()=>setFailed(true)} loading="eager"/>}
 {failed&&<Glass recipe={d.recipe}/>}
 {intro&&<div className="opening"><Glass recipe={d.recipe} intro/><i/></div>}
 </div></div>
}
export default function Club(){
 const [active,setActive]=useState(0),[expanded,expand]=useState(-1)
 const [seed,load]=useState<{index:number,version:number}|null>(null)
 const [custom,edit]=useState<Drink['recipe']|null>(null)
 const root=useRef<HTMLElement>(null)
 const {choose,step,memory,intro,skip,paused,togglePlay,previous,reverse}=useMotion(root,active,setActive)
 const d=drinks[active], origin=seed?.index??active, recipe=custom??drinks[origin].recipe
 const show=(i:number)=>{choose(i);if(i===active)history.pushState(null,'','#drink/'+d.slug);window.scrollTo({top:0,behavior:'instant'})}
 function build(index:number){load(s=>({index,version:(s?.version??0)+1})); edit(null)}
 useEffect(()=>{
  const restoreRecipe=()=>{
   const index=recipeIndex(location.hash)
   if(index!==-1)expand(index)
  }
  restoreRecipe()
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
  window.addEventListener('hashchange',restoreRecipe)
  return ()=>window.removeEventListener('hashchange',restoreRecipe)
 },[])
 return <main className="club" ref={root} id="top">
 <a className="jump" href="#menu">Skip to menu</a>
 <section aria-label="Featured drinks" className={'hero '+(intro?'intro ':'')+(reverse?'back ':'')+(previous!==null?'changing ':'')+(previous!==null&&drinks[previous].collection!==d.collection?'takeover':'')} style={{backgroundColor:d.bg,color:d.ink,"--green":d.ink} as React.CSSProperties}>
 <Header/>
 <div className="swipe" tabIndex={0} aria-label="Swipe or use arrow keys to change drinks">
 {previous!==null&&<div key={drinks[previous].slug} className="outgoing" aria-hidden style={{backgroundColor:drinks[previous].bg,color:drinks[previous].ink}}><Art d={drinks[previous]} intro={false}/></div>}
 <div className="incoming" key={d.slug} style={{backgroundColor:d.bg}}><Art d={d} intro={intro}/></div>
 </div>
 {previous!==null&&<div aria-hidden className="wash" key={d.slug+"-wash"}><div style={{backgroundImage:"url(/pours/"+d.wave+".webp)"}}/></div>}
 <div className="controls">
 <div className="switch">{collections.map((c,i)=><button key={c} aria-pressed={i===d.collection} onClick={()=>choose(memory.current[i])}>{c}</button>)}</div>
 <div className="count">{number(active)} <small>/ 08</small></div>
 <div className="arrows"><button aria-label="Previous drink" onClick={()=>step(-1)}><ArrowLeft/></button><button className="autoplay" aria-label={paused?"Play slideshow":"Pause slideshow"} onClick={togglePlay}>{paused?<Play size={15}/>:<Pause size={15}/>}</button><button aria-label="Next drink" onClick={()=>step(1)}><ArrowRight/></button></div>
 </div>
 <div className="details" aria-live={paused?"polite":"off"} aria-busy={previous!==null}>
 <span className="kicker">{collections[d.collection]} collection</span><h2>{d.name}</h2><p>{d.description}</p>
 <div className="chips">{d.ingredients.map(x=><span key={x}>{x}</span>)}</div>
 <a className="action" href={'#recipe-'+d.slug} onClick={()=>expand(active)}>Explore drink <ArrowDownRight size={19}/></a>
 </div>
 <div className="rail">{drinks.map((item,i)=><button key={item.slug} aria-label={item.name} aria-pressed={active===i} onClick={()=>choose(i)}><img draggable={false} src={item.thumb} alt=""/></button>)}</div>
 {intro&&<button className="skip action" onClick={skip}>Skip Intro <ArrowRight size={16}/></button>}
 </section>
 <div className="macro"><img loading="lazy" src={d.art} alt=""/><h2>Into the Glass</h2></div>
 <section className="paper" id="menu">
 <span className="kicker">{brand.tagline}</span><h2>Choose your pour.</h2>
 {collections.map((c,j)=><div key={c} className="family"><h3>{c}</h3><div className="lineup">{drinks.map((item,i)=>item.collection!==j?null:
 <article key={i} data-drink={item.slug} id={'recipe-'+item.slug} className={i===active?'selected':''} style={{backgroundColor:item.bg,color:item.ink}}>
 <button aria-expanded={expanded===i} onClick={()=>expand(expanded===i?-1:i)}>
 <small>{number(i)} / {c}</small><img loading="lazy" src={item.art} alt=""/><strong>{item.name}</strong><span aria-hidden="true"><ChevronDown size={19}/></span></button>
 <p>{item.description}</p>
 {expanded===i&&<div className="more"><p>{item.ingredients.join(' · ')}</p><button onClick={()=>show(i)}>View in hero ↗</button><a href="#build" onClick={()=>build(i)}>Customise ↓</a></div>}
 </article>)}</div></div>)}
 </section>
 <section className="paper originals" id="favourites">
 <span className="kicker">ChillChaska · Virar East</span><h2>House favourites</h2>
 {signatureDrinks.map(item=><a key={item.id} href={'/customize?category='+item.category+'&flavor='+item.flavor}>
 <strong>{item.name}</strong><span>{item.name.endsWith(item.kind)?'':item.kind}</span><b>₹{item.price}</b><ArrowUpRight size={22}/></a>)}
 <div className="categories">{categories.map(c=><a key={c.id} href={'/customize?category='+c.id}>{c.label} from ₹{c.price}</a>)}</div>
 </section>
 <Builder recipe={recipe} name={drinks[origin].name} change={r=>{if(!seed)load({index:active,version:0});edit(r)}} reset={()=>edit(null)} reload={()=>build(active)} selected={d.name}/>
 <Story/>
 <Hold key={JSON.stringify(recipe)+seed?.version} recipe={recipe}/>
 <Mood show={show}/>
 <section className="finale"><h2>More than a drink.</h2><div>{drinks.map((item,i)=><button key={i} onClick={()=>show(i)} aria-label={'Show '+item.name}><img loading="lazy" src={item.art} alt={item.alt}/></button>)}</div></section>
 <footer><a className="word" href="#top">ChillChaska<b aria-hidden="true">.</b></a><Links/><a href="#top">Back to top ↑</a><a href="/customize">ChillChaska 3D <ArrowUpRight size={15}/></a><span>{brand.address}</span><a href={"mailto:"+brand.email}>{brand.email}</a><a href="/login">Log in</a><a href="/orders">My orders</a></footer>
 </main>
}
