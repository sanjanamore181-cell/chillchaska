import {describe,it,expect} from 'vitest'
import {existsSync} from 'node:fs'
import {drinks,choices,findDrink,recipeIndex,summary} from '../app/catalogue'
import {signatureDrinks,recipePrice,flavorById,categoryById} from '../src/lib/drinks.js'
describe('ChillChaska favourites',()=>{
 for(const item of signatureDrinks)it(item.name+' matches its studio preset',()=>{
  expect(categoryById[item.category]).toBeDefined()
  expect(flavorById[item.flavor]).toBeDefined()
  expect(item.price).toBe(recipePrice({...item,glass:'tumbler',ice:'regular',toppings:[]}))
 })
})
describe('Pour Club',()=>{
 it('has eight unique recipes and stable deep links',()=>{
  expect(new Set(drinks.map(d=>d.slug)).size).toBe(8)
  expect(findDrink('#drink/unknown')).toBe(0)
  drinks.forEach((d,i)=>expect(findDrink('#drink/'+d.slug)).toBe(i))
 })
 it('maps the eight moods in menu order',()=>{
  expect(drinks.filter(d=>d.collection===0).map(d=>d.mood)).toEqual(['Fresh','Fruity','Creamy','Tropical'])
  expect(drinks.filter(d=>d.collection===1).map(d=>d.mood)).toEqual(['Refreshing','Sweet','Creamy','Bold'])
 })
 for(const d of drinks)it(d.name+' has a valid recipe and local assets',()=>{
  expect(recipeIndex('#recipe-'+d.slug)).toBe(drinks.indexOf(d))
  expect(findDrink('#recipe-'+d.slug)).toBe(drinks.indexOf(d))
  expect(existsSync('public/pours/'+d.wave+'.webp')).toBe(true)
  for(const [key,options] of Object.entries(choices))expect(options).toContain(d.recipe[key as keyof typeof choices])
  expect(summary(d.recipe)).toContain(d.recipe.sweetness+'%')
  for(const path of [d.art,d.thumb,...d.pieces.map(p=>p.src)])expect(existsSync('public'+path)).toBe(true)
 })
})
