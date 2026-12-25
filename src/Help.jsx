import React from 'react'
import { External, Modal, trello } from './ui'

export default function Help({ onClose, example }) {
  return (
    <Modal title="Velura basics" onClose={onClose}>
      <h3>Canto &amp; Codex</h3>
      <p>
        Each Canto grants 4 max Health and 10% more scaled rewards. Canto reaches 20.
        Progress depends on both XP and Codex lessons, with 12 lessons per Canto.
        You can spend 200 points in total and up to 75 per attribute.
      </p>
      <h3>Classes &amp; Remnants</h3>
      <p>
        Base classes unlock at Canto 1, Super at 10 and Ultra at 15.
        Heart Path and Martial Pinnacle share one Super slot on the way to Three Flowers.
        Filling both Super slots blocks an Ultra class and counts as Ultra for bloodline goals.
        Only fist classes keep base fist moves at Ultra or Double Super.
      </p>
      <p>
        The Remnant count turns red above the Canto reference. Extra picks still count toward your stats.
        Dormant Remnants give no bonuses. Active cards from the same tree can unlock extra effects.
      </p>
      <h3>Equipment</h3>
      <p>
        Choose an outfit from the catalogue. Pick an accessory to see its Binding or enter a custom name.
        Choose a rarity color and enter the stats
        on your item. Select equipped gear to see its stats below the grid, edit it or take it off.
        Look up stats and Bindings in Wiki → Equipment.
        Each hand can hold a weapon with its own enchantment.
      </p>
      <div className="modal-actions">
        <External url={trello}>Velura Trello</External>
        <button className="btn" onClick={example}>Load Example</button>
      </div>
    </Modal>
  )
}
