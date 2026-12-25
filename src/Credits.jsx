import React from 'react'
import { Panel } from './ui'

const contributors = ['rureo', 'koyidk', 'taizen_0', 'gutowen']

export default function Credits() {
  return (
    <Panel className="credits-sheet" aria-labelledby="credits-heading">
      <img alt="" width="72" height="72" src="/art/moon.png" />
      <h1 id="credits-heading">Credits</h1>
      <div className="credit-divider" aria-hidden="true" />
      <h2>Created by</h2>
      <p className="creator">cDoni</p>
      <h2>Trello Creator</h2>
      <p className="creator">lastashley</p>
      <h2>Contributors</h2>
      <ul>
        {contributors.map((name) => <li key={name}>{name}</li>)}
      </ul>
      <h2>Game art &amp; icons</h2>
      <p>Velura’s creators own the game artwork, including the inventory icons, frames and cards.
        Thank you to the players who shared screenshots and item details.</p>
    </Panel>
  )
}
