export const choices = {
  base: ['Matcha','Espresso'],
  milk: ['Dairy','Oat','Coconut','Condensed'],
  flavour: ['Plain','Strawberry','Mango','Caramel','Chocolate'],
  ice: ['None','Light','Regular']
} as const
export type Recipe = { [K in keyof typeof choices]: typeof choices[K][number] } & { sweetness:number }
export const collections = ['Matcha','Coffee']
export const ingredient = (id:number) => '/ingredients/'+id+'.webp'
function drink(name:string,title:string,description:string,ingredients:string[],bg:string,ink:string,
               mood:string,pieces:number[],base:Recipe['base'],milk:Recipe['milk'],flavour:Recipe['flavour'],sweetness:number){
  const slug=name.toLowerCase().replaceAll(' ','-')
  const recipe:Recipe={base,milk,flavour,sweetness,ice:'Regular'}
  const wave=flavour==="Strawberry"?"berry":flavour==="Mango"?"mango":base==="Matcha"?"tea":"coffee"
  return {wave,slug,name,title,description,ingredients,bg,ink,mood,collection:base==='Matcha'?0:1,recipe,
    art:'/products/'+slug+'.webp',thumb:'/products/'+slug+'-sm.webp',
    alt:name+' with ice and a splash of '+base.toLowerCase()+' in a clear glass',
    pieces:pieces.map((id,i)=>({src:ingredient(id),position:['far','near','middle','drop'][i]}))}
}
export const drinks=[
 drink('Classic Matcha','Matcha','Matcha folds through cold milk in soft green ribbons.',['Green tea','Milk','Ice'],'#bada80','#173e1b','Fresh',[0,0,9,11],'Matcha','Dairy','Plain',25),
 drink('Strawberry Matcha','Strawberry','Crushed strawberries, cold milk and whisked matcha.',['Strawberry','Milk','Matcha'],'#ffafbc','#81102f','Fruity',[0,3,2,11],'Matcha','Dairy','Strawberry',50),
 drink('Coconut Matcha','Coconut','Creamy coconut with a clean green finish.',['Coconut milk','Matcha','Ice'],'#95dbcb','#07443c','Creamy',[5,5,0,11],'Matcha','Coconut','Plain',25),
 drink('Mango Matcha','Mango','Sweet mango meets a grassy matcha pour.',['Mango','Milk','Matcha'],'#ffbb36','#702d04','Tropical',[0,4,4,11],'Matcha','Dairy','Mango',50),
 drink('Iced Latte','Coffee','Cold milk softens a bold shot of espresso.',['Espresso','Milk','Ice'],'#dfa881','#401f13','Refreshing',[6,6,9,15],'Espresso','Dairy','Plain',0),
 drink('Caramel Latte','Caramel','Amber caramel swirls through chilled espresso.',['Caramel','Espresso','Milk'],'#f9ac58','#612307','Sweet',[6,7,6,15],'Espresso','Dairy','Caramel',75),
 drink('Spanish Latte','Spanish','A silky layer of condensed milk sweetens each sip.',['Condensed milk','Espresso','Ice'],'#f6d290','#653014','Creamy',[6,9,6,15],'Espresso','Condensed','Plain',50),
 drink('Dark Mocha','Mocha','Deep cocoa with a roasted coffee finish.',['Chocolate','Espresso','Milk'],'#cb948d','#3a1421','Bold',[6,8,8,15],'Espresso','Dairy','Chocolate',50)
]
export type Drink=typeof drinks[number]
export const number=(n:number)=>String(n+1).padStart(2,'0')
export const recipeIndex=(hash:string)=>drinks.findIndex(d=>hash==='#recipe-'+d.slug)
export const findDrink=(hash:string)=>Math.max(0,recipeIndex(hash),drinks.findIndex(d=>hash==='#drink/'+d.slug))
export const summary=(r:Recipe)=>[r.base,r.milk+' milk',r.flavour,r.ice==='None'?'No ice':r.ice+' ice',r.sweetness+'% sweetness'].join(' · ')
