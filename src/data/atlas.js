import { terrain } from '../atlas.js'

// Centers of the eight region names in the unobstructed in-game overview.
export const regions = [
  ['Kanzan Highlands', 413.1, 113.1],
  ['Northern Crags', 392.5, 234.3],
  ['Verdant Hollow', 489.2, 277.5],
  ['Rocky Cliffs', 319.2, 317.9],
  ['Eastern Reach', 564.3, 298.2],
  ['Mournwood', 489.2, 411.9],
  ['The Grey Plateau', 336.1, 506.7],
  ['The Sajin Wastes', 770, 411.9, 'Restless'],
].map(([name, x, y, state]) => ({
  id: name.toLowerCase().replaceAll(' ', '-'), layer: 'region', name, x, y, area: 'Region',
  alias: state, note: state && `The in-game map showed this region as ${state} when recorded.`,
}))

export const layers = {
  shrine: { name: 'Shrines' },
  trainer: { name: 'Trainers' },
  person: { name: 'Other NPCs' },
}

// Positions are centers of in-game markers measured on the original 4700 × 4250
// terrain, before the overview is downsampled. Never include the player's arrow.
function locate(name, px, py) {
  return {
    id: name.toLowerCase().replaceAll("'", '').replaceAll(' ', '-'), name,
    x: terrain.x + px / 4700 * terrain.w,
    y: terrain.y + py / 4250 * terrain.h,
  }
}

// Local labels use the same native terrain as the pins. The last field marks
// names set in italics in the game. A label and a shrine may share a name.
export const localAreas = [
  ['Bandit Camp', 1507, 2602, true],
  ['Caravan Court', 3287, 2395, true],
  ['Cave Entrance', 1766, 2093, true],
  ['Cinderfall', 1463, 1515],
  ['Fallen Sage Plaza', 3706, 3667],
  ['Fumetsu Altar', 988, 917],
  ['Hakuun Ridge', 2081, 829],
  ['Honegahara Bone Field', 3721, 2970],
  ['Hoshimi Spires', 4021, 2576],
  ['Hyoketsu Basin', 1659, 1170],
  ['Ishimuro Cliffs', 2696, 3825],
  ['Kagero Village', 3671, 2391],
  ['Kareno Dunes', 4024, 3401],
  ['Kogane Pass', 2972, 2424],
  ['Mirror Basin', 1594, 2996, true],
  ['Mizube Village', 1113, 2371, true],
  ['Mizuchi Oasis', 3171, 3573],
  ['Nemizu Village', 1710, 2756, true],
  ["Ozrel's Hut", 838, 2552, true],
  ['Sakeme Ravine', 3949, 3173, true],
  ['Shirasuna Ruins', 2249, 4041],
  ['Shirayuki Shrine', 1291, 760],
  ['Slatecrown Ridge', 2538, 2418, true],
  ['Taiyo-in Temple', 4246, 2973],
  ['The Causeway', 982, 1896],
  ['The Hanging Ledge', 1688, 2693, true],
  ['Throne of the Unsevered', 672, 2740],
  ['Tsuribashi Ravine', 1104, 1086],
  ["Wayfarer's Rest", 1275, 2696, true],
  ['Yukimori Woods', 1569, 641],
].map(([name, px, py, italic = false]) => {
  const center = locate(name, px, py)
  return { ...center, id: 'area-' + center.id, layer: 'region', area: 'Local area', local: true, italic }
})
export const areas = [...regions, ...localAreas]

// Travel menu order. Keep unverified names out of the camera and visit history.
export const pendingShrines = ['Weeping Grove']
const shrines = [
  ['Bandit Road Shrine', 1508, 2592],
  ['Cinderfall', 1420, 1553],
  ["Dragon's Rest", 2083, 810],
  ['Entrance Of Umbral Depths', 1758, 2072],
  ['Kogane Bridge', 3104, 2402],
  ['Mirror Basin Shrine', 1592, 2992],
  ['Miwa Outpost', 2414, 2970],
  ['Reedcliffe Landing', 1121, 2373],
  ['Slatecrown Shrine', 2397, 2568],
  ['The Crossing', 893, 2643],
  ['The Fields', 1408, 2175],
  ['The Treehouse', 1756, 1737],
  ['Throne Of The Unsevered', 630, 2865],
  ['Tsukiyado', 4051, 2292],
  ['Umbral Camp', 2208, 2323],
].map(([name, x, y]) => ({ ...locate(name, x, y), layer: 'shrine', area: 'Shrine' }))

// Preserve the older trainer IDs so shared links and saved visits keep working.
// Only Kaede still relies on the earlier community overview.
const trainers = [
  ['Akagane', 'Shura Master', 1132, 721, 'Shirayuki Shrine', 'A one-armed killer in the ruins of Shirayuki Shrine. His left arm is steel with an axe folded inside it.', '/art/atlas-akagane.png'],
  ['Gennai', 'Flawed Fist', 2062, 2608, 'Mournwood', 'An old Onari who sleeps off his sake in a hammock under a pine. Wake him and he teaches the Flawed Fist.', '/art/atlas-gennai.png', 'Bj5jTvng'],
  ['Genji', 'Lancer', 2068, 2680, 'Mournwood', 'Runs the spear yard by the Fallen Altar, where every lancer learns to hold the line.', '/art/atlas-genji.png', 'yFNeMml9'],
  ['Gensai', 'Ashina Master', 1455, 1750, 'Northern Crags', 'On the lake shore below the falls. Complete the Way of Tomoe first.', '/art/atlas-gensai.png'],
  ['Hayato', 'Swordsman', 1417, 2192, 'The Fields', 'Near The Fields shrine.', '/art/atlas-hayato.png', 'dHMakJLt'],
  ['Hayate', 'Kazekiri', 1506, 1537, 'Cinderfall', 'Teaches Stalkers on the high ridge in the Northern Crags.', '/art/atlas-hayate.png', 'jnZ1Mobj'],
  ['Hoshimi', 'Star Reader', 4111, 2404, 'Hoshimi Spires', 'An old court star reader. Teaches the Onmyōji way, and the Gashadokuro that stands behind it, to a Yasunori with a loud enough name.', '/art/atlas-hoshimi.png'],
  ['Inei', 'Two Rivers', 4055, 2366, 'The Sajin Wastes', 'South of Tsukiyado shrine, near Hoshimi Spires. Yin. Your own face out in the Sajin Wastes, with black hair and nothing to say sorry for.', '/art/atlas-inei.png', 'N4kbNfLx'],
  ['Isao', 'Stalker', 2013, 2946, 'Mournwood', 'A blunt old knife-fighter on the cliff top who teaches the Stalker way, the dagger and the tanto, to anyone worth the hours.', '/art/atlas-isao.png', 'UlOikmZa', 'Infiltrator'],
  ['Itomaki', 'Hollow Vessel', 383, 3073, 'Throne of the Unsevered', 'Southwest of the throne. Winds the threads that pull a soul out of its body and into a puppet.', '/art/atlas-itomaki.png', 'DjVVUc5D'],
  ['Kaede', 'Meridian Palm', 1741, 1735, 'Verdant Hollow', 'In a tree hut near The Treehouse shrine.', null, '34RxZjkj'],
  ['Kagenori', 'Calendar Keeper', 1696, 2766, 'Nemizu Village', 'A shrine diviner who reads the ill days. Teaches the Yasunori way to Acolytes who have mastered a spell and can fight with a shakujo.', '/art/atlas-kagenori.png'],
  ['Kokoro', 'Musician Teacher', 1116, 2314, 'Mizube Village', 'Just north of the village. Teaches songs to those who can play on purpose, not by accident.', '/art/atlas-kokoro.png'],
  ['Kokushin', 'Brawler', 971, 2561, 'Rocky Cliffs', 'West of the water, south of Mizube Village. Teaches the Brawler way. Footing first, fists second.', '/art/atlas-kokushin.png'],
  ['Mo Yuan', 'Heart Path', 2286, 2264, 'Umbral Depths', 'Super · Canto 10. Find his tent beneath Verdant Hollow. Bring a light. Heart Path skills require a Jian. This Heart Path Master teaches the sword style from Third Rate to First Rate. Past that, he says, no master can carry you.', '/art/atlas-moyuan.png', '5mIwzq6g', 'MoYuan'],
  ['Nenji', 'Stonecleaver', 2535, 2529, 'Eastern Reach', 'Sleeps on a greatsword he drove into the rock at the lip of a pit in the Eastern Reach, near Slatecrown Ridge. Teaches the heavy blade to anyone who can wake him.', '/art/atlas-nenji.png', 'UcOMDUo1'],
  ['Ochiba', 'The Unblessed', 1081, 2643, 'Fallen Altar', 'West of Wayfarer’s Rest. A fallen angel who lives on an island in the sky above the Fallen Altar and teaches the spear to anyone heaven has already given up on.', '/art/atlas-ochiba.png'],
  ['Okuri', 'Huntsman', 1378, 1434, 'Northern Crags', 'The Hunt-Mother camps just outside Cinderfall, near the Tundra Gate.', '/art/atlas-okuri.png', 'mwWfNNYb'],
  ['Raika', 'Way of Tomoe', 431, 2886, 'Throne of the Unsevered', 'The map places Raika southwest of the throne. The description mentions a lightning-struck pine on Slatecrown Ridge. Teaches Marksmen to carry a blade beside the bow.', '/art/atlas-raika.png'],
  ['Regardo', 'Spell Teacher', 1044, 2383, 'Mizube Village', 'Sells starter grimoires and teaches Kotodama, casting without a grimoire, once your hands know the work.', '/art/atlas-regardo.png'],
  ['Rokuro', 'Hunter', 1421, 1528, 'Cinderfall', 'Near the bounty board, just north of the shrine.', '/art/atlas-rokuro.png', 'WWE4cpYT'],
  ['Soen', 'Quintessent Sage', 2486, 2008, 'Eastern Reach', 'An Elorin who meditates above perfectly raked gravel. Corrects Meridian palms into something flawless.', '/art/atlas-soen.png'],
  ['Sorae', 'Fencer', 1008, 2653, 'Throne of the Unsevered', 'A fencer who answers to no house, standing by the lake below Reedwater. Teaches the plain rapier to anyone, and leaves the rest of the road to them.', '/art/atlas-sorae.png', 'JI0pogdT'],
  ['The Great Owl', 'Shinobi Master', 2428, 2356, 'Slatecrown Ridge', 'An old master who only teaches the Shinobi way to the tempered.', '/art/atlas-greatowl.png'],
  ['Toragami', "Heaven's Equal Master", 1823, 898, 'Kanzan Highlands', 'A tiger-skinned brawler who guards the sealed altar at Fumetsu. The map marks Toragami in the central highlands, east of Fumetsu Altar.', '/art/atlas-toragami.png'],
  ['Tsubaki', 'Camellia', 1746, 2168, 'Cave Entrance', 'Yukika’s student teaches fencers just south of the cave entrance.', '/art/atlas-tsubaki.png'],
  ['Tsumuji', 'Wind Dancer Master', 1491, 1562, 'Cinderfall', 'Teaches Kazekiri students on the high ridge.', '/art/atlas-tsumuji.png'],
  ['Uroko', 'Ouroboros', 698, 2778, 'Throne of the Unsevered', 'The keeper of the Fallen Altar, who teaches lancers to strike, turn and always come back.', '/art/atlas-uroko.png'],
  ['Vaelor', 'Passive Teacher', 1559, 2661, 'The Hanging Ledge', 'Teaches a random passive for 80 sen. You do not get to choose.', '/art/atlas-vaelor.png'],
  ['WhiteDragon', 'Endless Coil', 2118, 832, 'Hakuun Ridge', 'The first serpent, asleep in Hakuun Ridge with its tail in its mouth. It teaches the coil that never stops turning to an Ouroboros who can go all the way around.', '/art/atlas-whitedragon.png', null, 'White Dragon'],
  ['Yoichi', 'Marksman', 1020, 2085, 'Rocky Cliffs', 'A hunter who keeps an archery range in the hills north of Mizube Village. Teaches the Marksman way to anyone who can hold a draw.', '/art/atlas-yoichi.png', 'AVwIk38Y'],
]

const people = [
  ['Daichi', "Toragami's Student", 1748, 851, 'Kanzan Highlands', 'Toragami’s student, who tests whether your fists can crack ice.', '/art/atlas-daichi.png'],
  ['Hanbei', 'House Registrar', 1296, 1864, 'Northern Crags', 'Bring a name, a crest and 3,000 sen to found a house.', '/art/atlas-hanbei.png'],
  ['Jinza', 'Cloak-Keeper', 2426, 2977, 'Miwa Outpost', 'Brother of the last Black Huntsman, lamed by a black scorpion on their last hunt together. He keeps the dead man’s black cloak for a hunter who has earned it.', '/art/atlas-jinza.png'],
  ['Mumyo', 'The Blind Pilgrim', 1342, 1318, 'Northern Crags', 'Beside a weathered statue on the mountain path.', '/art/atlas-mumyo.png'],
  ['Remiel', 'Seraph Warden', 418, 2996, 'Throne of the Unsevered', "A pale Seraphim who waits out the daylight in the Blood Broker's hut. Raises those who have tasted Uriel's Tear, once they have fed on enough of the fallen.", '/art/atlas-remiel.png'],
  ['Rensai', 'Keeper of the Night Road', 1029, 643, 'Shirayuki Shrine', 'An old pilgrim who spent twenty years walking Mumyo’s trail. He looks for fighters whose souls are trying to break loose, and shows them where the road begins.', '/art/atlas-rensai.png'],
  ['Tenzen', 'Trial Master', 1414, 1735, 'Northern Crags', 'Runs trials on the deck of the Ashina hideout.', '/art/atlas-tenzen.png'],
]

function characters(entries, layer) {
  return entries.map(([name, skill, x, y, area, note, portrait, card, alias]) => ({
    ...locate(name, x, y), layer, skill, area, note, portrait, alias,
    url: card && 'https://trello.com/c/' + card,
  }))
}

export const places = [...shrines, ...characters(trainers, 'trainer'), ...characters(people, 'person')]
