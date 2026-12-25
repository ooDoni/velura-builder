import React from 'react'
import { GemArt } from './Gems'
import { parseRecipe } from './itemFacts.js'
import images from './data/forge-sprites.json'

export function Recipe({ item }) {
  const recipe = parseRecipe(item?.crafting)
  if (!recipe) return null
  const { cost, priced, materials } = recipe
  return (
    <section className="craft-recipe" aria-label="Crafting">
      <header>
        <h4>Crafting{item.craftSmith && ' · ' + item.craftSmith}{item.craftRarity && item.craftRarity !== item.rarity && ' · ' + item.craftRarity}</h4>
        <span>{priced && <img src={images.Coin} alt="Coins" width="19" height="19"/>}{cost}</span>
      </header>
      <ul>
        {materials.map(({ name, count }) => (
          <li key={name}>
            {Object.hasOwn(images, name)
              ? <img src={images[name]} alt="" width="32" height="32"/>
              : <span className="material-gem"><GemArt name={name} size={22} /></span>}
            <span>{name}</span>
            {count != null && <b>× {count}</b>}
          </li>
        ))}
      </ul>
    </section>
  )
}
