// ═══════════════════════════════════════════════════════════════
// GAME CONSTANTS
// ═══════════════════════════════════════════════════════════════

export const MAP_WIDTH = 80;
export const MAP_HEIGHT = 40;
export const MIN_ROOM_SIZE = 5;
export const MAX_ROOM_SIZE = 12;
export const TILE_SIZE = 16;
export const ROOM_GAP = 2; // Minimum gap between rooms

export const TILE = { 
  FLOOR: 0, 
  WALL: 1, 
  DOOR: 2, 
  STAIRS_UP: 3, 
  STAIRS_DOWN: 4, 
  CORRIDOR: 5 
};

export const ROOM_TYPE = { 
  ENTRANCE: 'entrance', 
  MONSTER: 'monster', 
  NPC: 'npc', 
  TREASURE: 'treasure', 
  BOSS: 'boss', 
  EMPTY: 'empty' 
};

export const SCENE = { 
  TITLE: 'title', 
  FLOOR: 'floor', 
  COMBAT: 'combat', 
  NPC: 'npc', 
  INVENTORY: 'inventory', 
  GAMEOVER: 'gameover', 
  VICTORY: 'victory' 
};

export const COLORS = {
  floor: '#2A1F14',
  corridor: '#3A2F24',
  wall: '#1A1208',
  door: '#8B6914',
  stairsUp: '#2E7B7B',
  stairsDown: '#8B1A1A',
  fog: '#0A0806',
  explored: '#1A1208',
  hero: '#C9A352',
  monster: '#8B1A1A',
  npc: '#7B4AAA',
  item: '#3A8A3A',
  text: '#D4C5A0',
  dim: '#6A5A40',
};

export const TILE_CHARS = ['·', '█', '+', '<', '>', '·'];
export const TILE_COLORS = [
  COLORS.floor, 
  COLORS.wall, 
  COLORS.door, 
  COLORS.stairsUp, 
  COLORS.stairsDown, 
  COLORS.corridor
];

export const LEVEL_XP = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700];

export const NPC_RESPONSES = [
  "The dungeon holds many secrets, traveler. Seek the stairs when you are ready.",
  "I have seen the villain's power grow. Be wary on the deeper floors.",
  "The darkness here is ancient. It hungers for souls such as yours.",
  "I was once like you, brave adventurer. Now I am bound to these walls.",
  "Do not trust the shadows. They whisper lies to those who listen.",
];

export const FLOOR_EVENTS = [
  'A cold wind blows from the depths below...',
  'The walls seem to pulse with dark energy.',
  'You hear distant sounds of battle echoing.',
  'The air grows thick with the stench of decay.',
  'Ancient runes glow faintly on the walls.',
  'Your torch flickers, casting dancing shadows.',
];

// ═══════════════════════════════════════════════════════════════
// ITEMS
// ═══════════════════════════════════════════════════════════════

export const ITEMS = {
  CONSUMABLES: [
    { name: 'Health Potion', type: 'consumable', effect: { hp: 25 }, rarity: 0.5 },
    { name: 'Greater Health Potion', type: 'consumable', effect: { hp: 50 }, rarity: 0.25 },
    { name: 'Lesser Health Potion', type: 'consumable', effect: { hp: 15 }, rarity: 0.7 },
  ],
  WEAPONS: [
    { name: 'Iron Sword', type: 'weapon', effect: { atk: 3 }, rarity: 0.3 },
    { name: 'Steel Blade', type: 'weapon', effect: { atk: 5 }, rarity: 0.2 },
    { name: 'Obsidian Dagger', type: 'weapon', effect: { atk: 2 }, rarity: 0.4 },
    { name: 'War Axe', type: 'weapon', effect: { atk: 7 }, rarity: 0.1 },
  ],
  ARMOUR: [
    { name: 'Leather Armor', type: 'armour', effect: { def: 2 }, rarity: 0.3 },
    { name: 'Chainmail', type: 'armour', effect: { def: 4 }, rarity: 0.2 },
    { name: 'Plate Armor', type: 'armour', effect: { def: 6 }, rarity: 0.1 },
    { name: 'Mage Robes', type: 'armour', effect: { def: 1, maxHp: 10 }, rarity: 0.2 },
  ],
  ACCESSORIES: [
    { name: 'Ring of Strength', type: 'accessory', effect: { atk: 2 }, rarity: 0.2 },
    { name: 'Ring of Defense', type: 'accessory', effect: { def: 2 }, rarity: 0.2 },
    { name: 'Amulet of Vitality', type: 'accessory', effect: { maxHp: 15 }, rarity: 0.15 },
    { name: 'Lucky Charm', type: 'accessory', effect: { atk: 1, def: 1 }, rarity: 0.1 },
  ],
};

export function getRandomItem(floor) {
  const roll = Math.random();
  let pool = [];
  
  if (roll < 0.4) {
    pool = ITEMS.CONSUMABLES.filter(i => Math.random() < i.rarity);
  } else if (roll < 0.7) {
    pool = ITEMS.WEAPONS.filter(i => Math.random() < i.rarity);
  } else if (roll < 0.9) {
    pool = ITEMS.ARMOUR.filter(i => Math.random() < i.rarity);
  } else {
    pool = ITEMS.ACCESSORIES.filter(i => Math.random() < i.rarity);
  }
  
  if (pool.length === 0) {
    pool = ITEMS.CONSUMABLES;
  }
  
  return { ...pool[Math.floor(Math.random() * pool.length)] };
}

// ═══════════════════════════════════════════════════════════════
// NPCS
// ═══════════════════════════════════════════════════════════════

export const NPCS = [
  {
    name: 'Old Sage',
    title: 'Keeper of Lore',
    dialogue: 'I have watched travelers descend for centuries. Few return. May wisdom guide your path.',
    offer: 'Ancient Scroll (+5 ATK)',
    price: 50,
    givenItem: { name: 'Ancient Scroll', type: 'accessory', effect: { atk: 5 } },
  },
  {
    name: 'Wounded Knight',
    title: 'Fallen Warrior',
    dialogue: 'I fell on floor 7... the darkness was too strong. Take my sword, I no longer need it.',
    offer: 'Knight\'s Blade (+4 ATK)',
    price: 0,
    givenItem: { name: 'Knight\'s Blade', type: 'weapon', effect: { atk: 4 } },
  },
  {
    name: 'Mysterious Merchant',
    title: 'Wanderer of Floors',
    dialogue: 'Gold means nothing here, only survival. But perhaps we can trade...',
    offer: 'Health Potion',
    price: 20,
    givenItem: { name: 'Health Potion', type: 'consumable', effect: { hp: 25 } },
  },
  {
    name: 'Ghostly Spirit',
    title: 'Restless Soul',
    dialogue: 'I was betrayed by the villain long ago. Defeat him, and perhaps I may finally rest.',
    offer: 'Spirit Blessing (+3 DEF)',
    price: 0,
    givenItem: { name: 'Spirit Blessing', type: 'accessory', effect: { def: 3 } },
  },
  {
    name: 'Treasure Goblin',
    title: 'Keeper of Gold',
    dialogue: 'Shiny! Me likes shiny things! You give gold, me give... something nice?',
    offer: 'Greater Health Potion',
    price: 35,
    givenItem: { name: 'Greater Health Potion', type: 'consumable', effect: { hp: 50 } },
  },
];

export function getRandomNPC(floor) {
  return { ...NPCS[Math.floor(Math.random() * NPCS.length)] };
}
