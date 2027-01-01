import {useId,useEffect,useRef} from 'react'
import {Recipe,ingredient,drinks} from './catalogue'
export default function Glass({recipe,intro=false,progress=1,flow=false}:{recipe:Recipe,intro?:boolean,progress?:number,flow?:boolean}){
 const id='g'+useId().replace(/:/g,'')
 const ref=useRef<SVGSVGElement>(null)
 const tea=recipe.base==='Matcha', color=tea?'#588011':'#773610'
 const milk={Dairy:'#fff9e7',Condensed:'#ffdf9e',Oat:'#dcb98a',Coconut:'#ffffff'}[recipe.milk]
 const syrup={Plain:milk,Strawberry:'#ce253c',Mango:'#ffad00',Caramel:'#c7660b',Chocolate:'#3e180f'}[recipe.flavour]
 const count={None:0,Light:2,Regular:5}[recipe.ice]
 const texture=drinks.find(d=>d.recipe.base===recipe.base && d.recipe.flavour===recipe.flavour && d.recipe.milk===recipe.milk)
   ?? drinks.find(d=>d.recipe.base===recipe.base && d.recipe.flavour===recipe.flavour) ?? drinks[tea?0:4]
 useEffect(()=>{
  if(!intro)return
  const start=performance.now(),svg=ref.current!
  let frame=0
  function fill(t:number){
   const p=Math.min(1,Math.max(0,(t-start-1760)/2020))
   svg.style.setProperty('--level',(1-p)*326+'px')
   svg.style.setProperty('--swirl',(1-p)*-110+'px')
   if(p<1)frame=requestAnimationFrame(fill)
  }
  frame=requestAnimationFrame(fill);return ()=>cancelAnimationFrame(frame)
 },[intro])
 const url=(s:string)=>'url(#'+id+s+')'
 const outline="M61 92 L40 428 C39 467 168 491 182 453 L261 113 C286 44 68 42 61 92Z"
 return <svg ref={ref} className={'glass '+(flow||intro?'running':'')} viewBox="0 0 320 480" role="img" aria-label={recipe.base+' glass'} style={{'--level':(1-(intro?0:progress))*326+'px','--swirl':-110*(1-progress)+'px'} as React.CSSProperties}>
 <defs>
 <clipPath id={id+'body'}><path d="M30 154 Q110 132 178 151 T275 143 V480 H30Z" style={{transform:'translateY(var(--level))'}}/></clipPath>
 <clipPath id={id+'mask'}><path d={outline}/></clipPath>
 <linearGradient id={id+'rim'}><stop stopColor="#493927" stopOpacity=".42"/><stop offset=".06" stopColor="white" stopOpacity=".95"/><stop offset=".16" stopColor="white" stopOpacity=".08"/><stop offset=".66" stopColor="white" stopOpacity=".01"/><stop offset=".9" stopColor="#49300d" stopOpacity=".24"/><stop offset=".98" stopColor="white" stopOpacity=".8"/></linearGradient>
 <linearGradient id={id+'mix'} x2="0%" y2="100%"><stop stopColor={tea?'#274100':'#311200'}/><stop offset=".18" stopColor={color}/><stop offset=".54" stopColor={milk}/><stop offset=".72" stopColor={milk}/><stop offset=".95" stopColor={syrup}/></linearGradient>
 </defs>
 <path d={outline} fill="#fff4" stroke="#887f68" strokeWidth="1.8"/>
 <g clipPath={url('mask')}>
 <g visibility={!intro&&progress===0?'hidden':'visible'} style={{transform:'translateY(var(--level))'}}>
 <path d="M25 97 Q80 72 146 94 T282 90 V490 H25Z" fill={url('mix')} fillOpacity={recipe.milk==='Oat'?.85:.99}/>
 <g style={{transform:'translateX(var(--swirl))'}}>
 <path className="curl" d="M25 118 C270 155 42 202 174 260 S103 335 140 371 C85 300 210 335 112 265 S201 184 25 118" opacity=".5" fill={color}/>
 <path d="M30 420 Q205 390 111 316 T223 183 Q106 249 165 321 T30 444" fill={syrup} opacity=".7"/>
 </g>
 <ellipse cx="144" cy="99" rx="129" ry="29" fill={intro?milk:color} className={intro?'teaSurface':''} style={{color}}/>
 <ellipse className="ripple" cx="154" cy="95" rx="58" ry="14" fill="none" stroke="#fff9" strokeWidth="3"/>
 </g>
 <image href={texture.art} width="320" height="480" clipPath={url('body')} opacity={texture.recipe.flavour===recipe.flavour?.69:.37}/>
 {Array.from({length:count},(_,i)=><g key={i} style={{transform:'translateY(min(275px,var(--level)))'}}><image href={ingredient(9)} x={[74,149,117,58,189][i]} y={[76,84,52,120,65][i]} width="75" height="75" opacity={i%2?.65:.92} transform={'rotate('+i*7+' '+(98+i*31)+' 101)'}/></g>)}
 <path d="M30 410 Q89 450 195 437 L185 490 H30Z" fill="#e3dfccbb" stroke="white" strokeWidth="4"/>
 </g>
 {(flow||intro)&&<g className="stream" style={{color}}><path d="M161 -5 Q150 55 157 94 v326" stroke="currentColor" fill="none" strokeWidth="15" style={{clipPath:'inset(0 0 calc(326px - var(--level)) 0)'}}/><path d="M157 -5 L153 96 v326" stroke="#fffa" fill="none" strokeWidth="3" style={{clipPath:'inset(0 0 calc(326px - var(--level)) 0)'}}/></g>}
 <path d={outline} fill={url('rim')}/>
 <ellipse cx="161" cy="98" rx="100" ry="33" transform="rotate(6 161 98)" stroke="#fff9" fill="none" strokeWidth="4"/>
 {Array.from({length:52},(_,i)=><circle key={i} cx={79+Math.abs(Math.sin(i*131))*103} cy={135+i*43%281} r={1+i%4*.55} fill={url('rim')} stroke="#fff8" strokeWidth=".6"/>)}
 </svg>
}
