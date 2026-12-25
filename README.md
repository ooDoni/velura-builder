# Velura Builder

An unofficial character planner, wiki and map for the Roblox game **Velura**. Live at **[velurabuilder.cc](https://velurabuilder.cc)**.

- **Builder**: attributes, Canto, race, classes, cards, equipment, dual weapons and enchantments, with every total traced back to its source.
- **Wiki**: 209 cards, 72 weapons, 37 outfits, 15 races, 35 classes, equipment, enchantments and a field guide, each with its own link.
- **Map**: regions, shrines, trainers and NPCs.
- **Sharing**: private drafts in your browser, public links, JSON files and an offline copy.

## Run it

You need Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

| Command | Result |
| --- | --- |
| `npm test` | Runs the test suite |
| `npm run build` | Static site in `dist/` |
| `npm run portable` | Single offline file, `Velura-Builder.html` |
| `npm run worker` | Server bundle with the link API. Needs ImageMagick |

The planner works without an account or a server. Only shared links and the optional Discord library use the Worker and its database, whose migrations are in `drizzle/`.

## Add or correct something

The catalogue lives in `src/data/`. Most changes touch one of these files:

| File | Contents |
| --- | --- |
| `cards.json`, `sprites.json`, `trees.json` | Cards, their artwork and their trees |
| `world.js` | Races, classes and weapons |
| `equipment.js` | Outfits, accessories and Charms |
| `racial.json`, `enchantments.json` | Traits and enchantments |
| `worldGuide.js`, `fieldNotes.js` | Field Guide |
| `researchNotes.json` | Dated notes shown under an entry |

A few rules keep the numbers trustworthy:

1. Record what the game shows. If a value is unknown, use `null` and say so in a note. Never estimate it.
2. A newer in-game capture replaces an older patch note. A newer patch replaces only the values it mentions.
3. Conditional effects stay in the text. Only permanent bonuses count toward totals.
4. Keep names stable, because saved builds refer to them. If the game renames something, add an alias.
5. A card known only from its fairy offer stays blank until the real card is captured. Do not submit pictures that show other players, names or chats.

Run `npm test` before opening a pull request. [docs/REFERENCE.md](docs/REFERENCE.md) explains each screen, the sources and the artwork scripts in detail.

## Credits and license

Created by cDoni. Trello by lastashley. Thanks to rureo, koyidk, taizen_0, gutowen and the Velura testers for captures and corrections, and to the Velura team for allowing the game artwork here.

The **code** is under the [MIT License](LICENSE). The **game content** is not: Velura's name, artwork, icons, card and item texts belong to the game's creators and are included for this fan project only. See [NOTICE.md](NOTICE.md).
