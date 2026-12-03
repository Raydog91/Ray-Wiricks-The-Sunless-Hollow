import type { SunlessRoom } from '../types/sunless';

export const SUNLESS_ROOMS: Record<string, SunlessRoom> = {
  OUTPOST: {
    id: 'OUTPOST',
    name: "Wirick's Expedition Outpost",
    zone: 'surface',
    description:
      'You are inside Wirick Expedition Outpost, a sturdy granite shelter built into the crags of Blackwood Ridge. A timber desk holds expedition journals, and a heavy brass RELIC VAULT is set into the stone wall for storing discoveries. In the timber floorboards, a heavy iron hatch with a padlocked wheel leads down into the mountain.',
    shortDesc: 'You are inside the Expedition Outpost. The brass Relic Vault and the basement hatch are here.',
    isDark: false,
    coordinates: { x: 200, y: 50, level: 0 },
    exits: [
      { direction: 'OUT', label: 'Out to Blackwood Ridge', targetRoomId: 'BLACKWOOD_RIDGE' },
      { direction: 'N', label: 'North to Blackwood Ridge', targetRoomId: 'BLACKWOOD_RIDGE' },
      {
        direction: 'D',
        label: 'Down through Iron Hatch',
        targetRoomId: 'HATCH_DESCENT',
        condition: (s) => s.hatchUnlocked,
        blockedMessage: 'The iron floor hatch is sealed tight with a heavy padlock. You need a key to unlock it.',
      },
    ],
  },

  BLACKWOOD_RIDGE: {
    id: 'BLACKWOOD_RIDGE',
    name: 'Blackwood Mountain Ridge',
    zone: 'surface',
    description:
      'You stand atop a windswept mountain ridge flanked by towering ancient pines. To the south sits the sturdy granite walls of Wirick’s Expedition Outpost. Cold fog drifts through the valleys below, and a rocky path leads eastward toward a gravel gully.',
    shortDesc: 'You are on Blackwood Mountain Ridge. The outpost lies to the south, and a trail descends east.',
    isDark: false,
    coordinates: { x: 200, y: 15, level: 0 },
    exits: [
      { direction: 'S', label: 'South into Outpost', targetRoomId: 'OUTPOST' },
      { direction: 'IN', label: 'Enter Outpost', targetRoomId: 'OUTPOST' },
      { direction: 'E', label: 'East down to Gravel Gully', targetRoomId: 'GRAVEL_GULLY' },
    ],
  },

  GRAVEL_GULLY: {
    id: 'GRAVEL_GULLY',
    name: 'Dry Gravel Gully',
    zone: 'surface',
    description:
      'You are in a sunken gully of white river gravel. At the northern end, an overgrown ancient arch of carved basalt emerges from the mountain roots, framing a narrow fissure that breathes cold, mineral-scented air.',
    shortDesc: 'You are in the gravel gully beside the ancient basalt arch.',
    isDark: false,
    coordinates: { x: 320, y: 50, level: 0 },
    exits: [
      { direction: 'W', label: 'West up to Mountain Ridge', targetRoomId: 'BLACKWOOD_RIDGE' },
      { direction: 'IN', label: 'Crawl through Basalt Arch', targetRoomId: 'COBBLE_SIPHON' },
      { direction: 'N', label: 'North through Basalt Arch', targetRoomId: 'COBBLE_SIPHON' },
    ],
  },

  HATCH_DESCENT: {
    id: 'HATCH_DESCENT',
    name: 'Vertical Hatch Descent',
    zone: 'upper_caves',
    description:
      'You are clinging to cold iron rungs mounted into the shaft walls directly beneath the Outpost hatch. A updraft of damp, subterranean air chills your skin. The ladder leads upward to the warm outpost and downward into a vaulted chamber.',
    shortDesc: 'You are on the vertical ladder shaft beneath the Outpost hatch.',
    isDark: true,
    coordinates: { x: 200, y: 120, level: 1 },
    exits: [
      { direction: 'U', label: 'Up to Expedition Outpost', targetRoomId: 'OUTPOST' },
      { direction: 'OUT', label: 'Up into Outpost', targetRoomId: 'OUTPOST' },
      { direction: 'D', label: 'Down to Echoing Vestibule', targetRoomId: 'ECHOING_VESTIBULE' },
    ],
  },

  COBBLE_SIPHON: {
    id: 'COBBLE_SIPHON',
    name: 'Cobblestone Siphon',
    zone: 'upper_caves',
    description:
      'A low, curving tunnel lined with wet, smooth river cobblestones. Bands of pale blue phosphorescent moss cling to crevices in the ceiling, illuminating your footsteps with an ethereal, watery gleam.',
    shortDesc: 'You are in the slippery Cobblestone Siphon. Passages lead out and southwest.',
    isDark: false,
    coordinates: { x: 320, y: 120, level: 1 },
    exits: [
      { direction: 'OUT', label: 'Out to Gravel Gully', targetRoomId: 'GRAVEL_GULLY' },
      { direction: 'SW', label: 'Southwest into Echoing Vestibule', targetRoomId: 'ECHOING_VESTIBULE' },
      { direction: 'W', label: 'West into Echoing Vestibule', targetRoomId: 'ECHOING_VESTIBULE' },
    ],
  },

  ECHOING_VESTIBULE: {
    id: 'ECHOING_VESTIBULE',
    name: 'The Echoing Vestibule',
    zone: 'upper_caves',
    description:
      'A vast cavernous hall fifty cubits high. Mineral water drips from towering soda-straw stalactites into stone basins, creating a natural chorus of chiming tones that echo endlessly through the dark. Natural limestone staircases descend deeper south toward the chasms.',
    shortDesc: 'You are in the Echoing Vestibule. A ladder ascends up, and arches lead south and east.',
    isDark: true,
    coordinates: { x: 200, y: 180, level: 1 },
    exits: [
      { direction: 'U', label: 'Up the Ladder Shaft', targetRoomId: 'HATCH_DESCENT' },
      { direction: 'NE', label: 'Northeast to Cobblestone Siphon', targetRoomId: 'COBBLE_SIPHON' },
      { direction: 'S', label: 'South to Whispering Rift', targetRoomId: 'WHISPERING_RIFT_EAST' },
      { direction: 'E', label: 'East to Fossil Gallery', targetRoomId: 'FOSSIL_GALLERY' },
    ],
  },

  FOSSIL_GALLERY: {
    id: 'FOSSIL_GALLERY',
    name: 'The Fossil Gallery',
    zone: 'upper_caves',
    description:
      'The walls of this dry, limestone corridor are packed with spiral ammonites, sea-lilies, and trilobites preserved in marble. An ancient stone pedestal carved like an unfolding lotus flower rests in an alcove along the wall.',
    shortDesc: 'You are in the Fossil Gallery. Passages lead west and down.',
    isDark: true,
    coordinates: { x: 320, y: 180, level: 1 },
    exits: [
      { direction: 'W', label: 'West to Echoing Vestibule', targetRoomId: 'ECHOING_VESTIBULE' },
      { direction: 'D', label: 'Down to Subterranean Shore', targetRoomId: 'SUBTERRANEAN_SHORE' },
    ],
  },

  WHISPERING_RIFT_EAST: {
    id: 'WHISPERING_RIFT_EAST',
    name: 'Whispering Rift (East Verge)',
    zone: 'crystal_chasm',
    description:
      'You stand on the sheer eastern precipice of a terrifyingly deep chasm. Across the yawning void, the western side lies sixty paces away, unreachable. In the abyss below, warm subterranean air rises with a faint whisper like singing glass. Runic pylons of azure quartz frame the broken edge.',
    shortDesc: 'You are at the east verge of the Whispering Rift.',
    isDark: true,
    coordinates: { x: 200, y: 260, level: 2 },
    exits: [
      { direction: 'N', label: 'North to Echoing Vestibule', targetRoomId: 'ECHOING_VESTIBULE' },
      { direction: 'E', label: 'East into Crystal Alcove', targetRoomId: 'CRYSTAL_ALCOVE' },
      {
        direction: 'W',
        label: 'Cross across to Western Rift',
        targetRoomId: 'WHISPERING_RIFT_WEST',
        condition: (s) => s.bridgeConstructed,
        blockedMessage:
          'A yawning abyss drops thousands of feet into blackness! You cannot cross without a bridge across the rift.',
      },
    ],
  },

  WHISPERING_RIFT_WEST: {
    id: 'WHISPERING_RIFT_WEST',
    name: 'Whispering Rift (West Verge)',
    zone: 'crystal_chasm',
    description:
      'You are on the western ledge of the great chasm. A glowing bridge of coherent crystal light hums softly where it anchors into the rock. Grand carved pillars flank a wide subterranean boulevard heading west into the deep mountain vaults.',
    shortDesc: 'You are on the western verge of the Whispering Rift.',
    isDark: true,
    coordinates: { x: 100, y: 260, level: 2 },
    exits: [
      {
        direction: 'E',
        label: 'East across Light Bridge',
        targetRoomId: 'WHISPERING_RIFT_EAST',
        condition: (s) => s.bridgeConstructed,
        blockedMessage: 'The bridge has dissolved; the abyss bars your retreat!',
      },
      { direction: 'W', label: 'West to Sentinel Hall', targetRoomId: 'SENTINEL_HALL' },
      { direction: 'S', label: 'South to Astronomer’s Crypt', targetRoomId: 'ASTRONOMER_CRYPT' },
    ],
  },

  CRYSTAL_ALCOVE: {
    id: 'CRYSTAL_ALCOVE',
    name: 'The Singing Crystal Alcove',
    zone: 'crystal_chasm',
    description:
      'A breathtaking crystalline grotto where massive amethyst and golden quartz obelisks jut from the floors and ceiling. The crystals hum in sympathetic resonance with every sound you make, filling the chamber with gentle, harmonic overtones.',
    shortDesc: 'You are in the Singing Crystal Alcove.',
    isDark: true,
    coordinates: { x: 290, y: 260, level: 2 },
    exits: [{ direction: 'W', label: 'West to Whispering Rift', targetRoomId: 'WHISPERING_RIFT_EAST' }],
  },

  SUBTERRANEAN_SHORE: {
    id: 'SUBTERRANEAN_SHORE',
    name: 'Subterranean River Shore',
    zone: 'crystal_chasm',
    description:
      'You stand upon black volcanic sand at the edge of a subterranean river that flows silent and dark through the earth. Small bioluminescent cave fish dart through the shallows like shooting stars. The river current sweeps down toward a roaring cascade to the south.',
    shortDesc: 'You are on the black sand shore of the subterranean river.',
    isDark: true,
    coordinates: { x: 320, y: 320, level: 2 },
    exits: [
      { direction: 'U', label: 'Up to Fossil Gallery', targetRoomId: 'FOSSIL_GALLERY' },
      { direction: 'S', label: 'South to Roaring Cascade', targetRoomId: 'UNDERGROUND_CASCADE' },
      { direction: 'W', label: 'West along the River Path', targetRoomId: 'LUMINOUS_GROTTO' },
    ],
  },

  UNDERGROUND_CASCADE: {
    id: 'UNDERGROUND_CASCADE',
    name: 'The Roaring Cascade',
    zone: 'crystal_chasm',
    description:
      'A subterranean torrent plunges over a sheer basalt cataract into an unfathomable mist-filled abyss. The roar of falling water shakes the stone beneath your boots. A damp ledge curves behind the waterfall curtain.',
    shortDesc: 'You are beside the roaring subterranean waterfall.',
    isDark: true,
    coordinates: { x: 320, y: 400, level: 2 },
    exits: [{ direction: 'N', label: 'North to River Shore', targetRoomId: 'SUBTERRANEAN_SHORE' }],
  },

  SENTINEL_HALL: {
    id: 'SENTINEL_HALL',
    name: 'Hall of the Serpent Sentinel',
    zone: 'deep_vaults',
    description:
      'A colossal throne room lined with fluted pillars. Guarding the northern gate is the CLOCKWORK SERPENT SENTINEL—a thirty-foot mechanical serpent of articulated bronze and orichalcum. Its ruby eyes glow with smoldering threat, and steam hisses from its fangs, daring anyone to approach!',
    shortDesc: 'You are in the Hall of the Serpent Sentinel.',
    isDark: true,
    coordinates: { x: 30, y: 260, level: 3 },
    exits: [
      { direction: 'E', label: 'East to Whispering Rift', targetRoomId: 'WHISPERING_RIFT_WEST' },
      {
        direction: 'N',
        label: 'North to Vault Antechamber',
        targetRoomId: 'VAULT_ANTECHAMBER',
        condition: (s) => s.sentinelSoothed,
        blockedMessage:
          'The fierce bronze serpent lashes out with razor fangs, driving you back! Its mechanical senses detect any intrusion.',
      },
      { direction: 'S', label: 'South to Runesmith Foundry', targetRoomId: 'RUNESMITH_FOUNDRY' },
    ],
  },

  LUMINOUS_GROTTO: {
    id: 'LUMINOUS_GROTTO',
    name: 'The Luminous Grotto',
    zone: 'deep_vaults',
    description:
      'A tranquil, hidden sanctuary filled with giant glowing azure mushrooms and gentle pools of crystalline mineral water. Carved into the polished obsidian floor is an ancient circle of arcane teleportation runes engraved with the word "VALRAX".',
    shortDesc: 'You are in the tranquil Luminous Grotto. The VALRAX glyph glows on the stone.',
    isDark: false, // Naturally illuminated by bioluminescent fungi!
    coordinates: { x: 200, y: 340, level: 3 },
    exits: [
      { direction: 'E', label: 'East to River Shore', targetRoomId: 'SUBTERRANEAN_SHORE' },
      { direction: 'W', label: 'West toward Crypts', targetRoomId: 'ASTRONOMER_CRYPT' },
    ],
  },

  ASTRONOMER_CRYPT: {
    id: 'ASTRONOMER_CRYPT',
    name: 'The Astronomer’s Crypt',
    zone: 'deep_vaults',
    description:
      'A ceremonial hemispherical dome of black diorite. Thousands of luminescent mineral flecks are embedded in the dome, forming a perfect map of the ancient night sky ten thousand years ago. In the center sits an alabaster astrolabe mounted on a stone pedestal.',
    shortDesc: 'You are in the Astronomer’s Crypt under the stone star map.',
    isDark: true,
    coordinates: { x: 100, y: 340, level: 3 },
    exits: [
      { direction: 'N', label: 'North to Whispering Rift (West)', targetRoomId: 'WHISPERING_RIFT_WEST' },
      { direction: 'E', label: 'East to Luminous Grotto', targetRoomId: 'LUMINOUS_GROTTO' },
      { direction: 'W', label: 'West to Runesmith Foundry', targetRoomId: 'RUNESMITH_FOUNDRY' },
    ],
  },

  RUNESMITH_FOUNDRY: {
    id: 'RUNESMITH_FOUNDRY',
    name: 'The Runesmith’s Foundry',
    zone: 'deep_vaults',
    description:
      'An abandoned subterranean forge illuminated by embers that still glow within a stone hearth. An enormous anvil carved from a single dense meteorite sits upon a basalt plinth. Racks of tongs, stone crucibles, and orichalcum slag line the workbenches.',
    shortDesc: 'You are in the ancient Runesmith’s Foundry.',
    isDark: true,
    coordinates: { x: 30, y: 340, level: 3 },
    exits: [
      { direction: 'N', label: 'North to Sentinel Hall', targetRoomId: 'SENTINEL_HALL' },
      { direction: 'E', label: 'East to Astronomer’s Crypt', targetRoomId: 'ASTRONOMER_CRYPT' },
    ],
  },

  VAULT_ANTECHAMBER: {
    id: 'VAULT_ANTECHAMBER',
    name: 'The Vault Antechamber',
    zone: 'deep_vaults',
    description:
      'A solemn, towering arch of black basalt carved with winding serpents and planetary spheres. Before you stands a monolithic double door of cast orichalcum. A keyhole sculpted like a coiled serpent’s mouth awaits its key.',
    shortDesc: 'You are before the colossal orichalcum gate of the ancient vault.',
    isDark: true,
    coordinates: { x: 30, y: 180, level: 3 },
    exits: [
      { direction: 'S', label: 'South to Sentinel Hall', targetRoomId: 'SENTINEL_HALL' },
      {
        direction: 'N',
        label: 'Enter the Vault of Ancients',
        targetRoomId: 'VAULT_OF_ANCIENTS',
        condition: (s) => s.ancientGateUnlocked,
        blockedMessage: 'The orichalcum gate is locked tight! The keyhole requires the Bronze Serpent Key.',
      },
    ],
  },

  VAULT_OF_ANCIENTS: {
    id: 'VAULT_OF_ANCIENTS',
    name: 'The Vault of Ancients',
    zone: 'deep_vaults',
    description:
      'You step into the magnificent heart of the Sunless Hollows! The air hums with pure crystalline harmony. Columns of translucent alabaster support a golden dome. Resting upon an elevated central pedestal is the legendary PRIMORDIAL STAR-CORE, radiating cosmic light and unmeasured antiquity!',
    shortDesc: 'You stand inside the legendary Vault of Ancients!',
    isDark: false, // The Star-Core radiates brilliant cosmic light!
    coordinates: { x: 30, y: 100, level: 3 },
    exits: [{ direction: 'S', label: 'South to Vault Antechamber', targetRoomId: 'VAULT_ANTECHAMBER' }],
  },
};
