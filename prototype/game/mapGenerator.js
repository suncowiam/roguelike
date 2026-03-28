// ═══════════════════════════════════════════════════════════════
// MAP GENERATION - BSP Algorithm
// ═══════════════════════════════════════════════════════════════

import { 
  MAP_WIDTH, MAP_HEIGHT, MIN_ROOM_SIZE, MAX_ROOM_SIZE, 
  TILE, ROOM_TYPE, ROOM_GAP 
} from './constants.js';

export function generateMap(floor) {
  const tiles = Array(MAP_HEIGHT).fill(null).map(() => Array(MAP_WIDTH).fill(TILE.WALL));
  const rooms = [];
  
  function splitBSP(x, y, w, h, depth) {
    // Check if area is large enough for a room (with gap)
    if (w < MIN_ROOM_SIZE + ROOM_GAP * 2 || h < MIN_ROOM_SIZE + ROOM_GAP * 2) {
      return null;
    }
    
    // If we've reached max depth or area is too small to split, create a room
    if (depth <= 0 || (w < MIN_ROOM_SIZE * 3 && h < MIN_ROOM_SIZE * 3)) {
      const maxRoomW = Math.min(MAX_ROOM_SIZE, w - ROOM_GAP * 2);
      const maxRoomH = Math.min(Math.floor(MAX_ROOM_SIZE / 1.2), h - ROOM_GAP * 2);
      
      if (maxRoomW < MIN_ROOM_SIZE || maxRoomH < MIN_ROOM_SIZE) {
        return null;
      }
      
      const roomW = MIN_ROOM_SIZE + Math.floor(Math.random() * (maxRoomW - MIN_ROOM_SIZE + 1));
      const roomH = MIN_ROOM_SIZE + Math.floor(Math.random() * (maxRoomH - MIN_ROOM_SIZE + 1));
      
      // Center room with gap, but ensure it stays within bounds
      const roomX = x + ROOM_GAP + Math.floor(Math.random() * Math.max(1, w - roomW - ROOM_GAP * 2));
      const roomY = y + ROOM_GAP + Math.floor(Math.random() * Math.max(1, h - roomH - ROOM_GAP * 2));
      
      // Carve the room with walls around it
      for (let ry = roomY - 1; ry <= roomY + roomH && ry < MAP_HEIGHT - 1; ry++) {
        for (let rx = roomX - 1; rx <= roomX + roomW && rx < MAP_WIDTH - 1; rx++) {
          if (ry >= 0 && rx >= 0 && tiles[ry][rx] !== TILE.FLOOR) {
            tiles[ry][rx] = TILE.WALL;
          }
        }
      }
      
      // Carve the actual floor
      for (let ry = roomY; ry < roomY + roomH && ry < MAP_HEIGHT - 1; ry++) {
        for (let rx = roomX; rx < roomX + roomW && rx < MAP_WIDTH - 1; rx++) {
          if (ry >= 0 && rx >= 0) {
            tiles[ry][rx] = TILE.FLOOR;
          }
        }
      }
      
      const room = {
        x: roomX, y: roomY, w: roomW, h: roomH,
        // Room connection points (edges, not center)
        leftX: roomX,
        rightX: roomX + roomW - 1,
        topY: roomY,
        bottomY: roomY + roomH - 1,
        centerX: Math.floor(roomX + roomW / 2),
        centerY: Math.floor(roomY + roomH / 2),
        type: ROOM_TYPE.EMPTY,
        entities: [],
        cleared: false,
      };
      rooms.push(room);
      return room;
    }
    
    // Try to split the area
    const splitH = Math.random() > 0.5;
    let room1 = null;
    let room2 = null;
    
    if (splitH && h >= MIN_ROOM_SIZE * 2 + ROOM_GAP * 2) {
      const split = Math.floor(MIN_ROOM_SIZE + Math.random() * (h - MIN_ROOM_SIZE * 2));
      room1 = splitBSP(x, y, w, split, depth - 1);
      room2 = splitBSP(x, y + split, w, h - split, depth - 1);
    } else if (w >= MIN_ROOM_SIZE * 2 + ROOM_GAP * 2) {
      const split = Math.floor(MIN_ROOM_SIZE + Math.random() * (w - MIN_ROOM_SIZE * 2));
      room1 = splitBSP(x, y, split, h, depth - 1);
      room2 = splitBSP(x + split, y, w - split, h, depth - 1);
    }
    
    // Only connect if both rooms were created
    if (room1 && room2) {
      connectRooms(room1, room2, tiles);
    } else if (room1) {
      return room1;
    } else if (room2) {
      return room2;
    }
    
    return null;
  }
  
  function connectRooms(r1, r2, tiles) {
    let x1, y1, x2, y2;
    
    // Determine which edges face each other
    if (Math.abs(r1.centerX - r2.centerX) > Math.abs(r1.centerY - r2.centerY)) {
      // Horizontal connection
      if (r1.centerX < r2.centerX) {
        x1 = r1.rightX;
        y1 = r1.centerY;
        x2 = r2.leftX;
        y2 = r2.centerY;
      } else {
        x1 = r1.leftX;
        y1 = r1.centerY;
        x2 = r2.rightX;
        y2 = r2.centerY;
      }
    } else {
      // Vertical connection
      if (r1.centerY < r2.centerY) {
        x1 = r1.centerX;
        y1 = r1.bottomY;
        x2 = r2.centerX;
        y2 = r2.topY;
      } else {
        x1 = r1.centerX;
        y1 = r1.topY;
        x2 = r2.centerX;
        y2 = r2.bottomY;
      }
    }
    
    // Carve corridor (L-shaped: horizontal then vertical)
    let cx = x1;
    let cy = y1;
    
    // Horizontal segment
    while (cx !== x2) {
      if (cx >= 0 && cx < MAP_WIDTH && cy >= 0 && cy < MAP_HEIGHT && tiles[cy][cx] !== TILE.FLOOR) {
        tiles[cy][cx] = TILE.CORRIDOR;
      }
      cx += cx < x2 ? 1 : -1;
    }
    
    // Vertical segment
    while (cy !== y2) {
      if (cx >= 0 && cx < MAP_WIDTH && cy >= 0 && cy < MAP_HEIGHT && tiles[cy][cx] !== TILE.FLOOR) {
        tiles[cy][cx] = TILE.CORRIDOR;
      }
      cy += cy < y2 ? 1 : -1;
    }
    
    // Final cell
    if (cx >= 0 && cx < MAP_WIDTH && cy >= 0 && cy < MAP_HEIGHT && tiles[cy][cx] !== TILE.FLOOR) {
      tiles[cy][cx] = TILE.CORRIDOR;
    }
  }
  
  splitBSP(1, 1, MAP_WIDTH - 2, MAP_HEIGHT - 2, 5);
  
  // Assign room types based on floor
  const monsterCount = Math.min(2 + Math.floor(floor / 2), 8);
  const entranceRoom = rooms[0];
  entranceRoom.type = ROOM_TYPE.ENTRANCE;
  
  // Place stairs
  if (floor > 1) {
    tiles[entranceRoom.centerY][entranceRoom.centerX] = TILE.STAIRS_UP;
  }
  
  const exitRoom = rooms[rooms.length - 1];
  if (floor === 10) {
    exitRoom.type = ROOM_TYPE.BOSS;
  } else {
    tiles[exitRoom.centerY][exitRoom.centerX] = TILE.STAIRS_DOWN;
  }
  
  // Assign monster rooms
  const availableRooms = rooms.filter(r => r.type === ROOM_TYPE.EMPTY);
  for (let i = 0; i < monsterCount && i < availableRooms.length; i++) {
    const idx = Math.floor(Math.random() * availableRooms.length);
    availableRooms[idx].type = ROOM_TYPE.MONSTER;
    availableRooms.splice(idx, 1);
  }
  
  // Assign NPC room
  if (availableRooms.length > 0 && floor < 10) {
    const idx = Math.floor(Math.random() * availableRooms.length);
    availableRooms[idx].type = ROOM_TYPE.NPC;
    availableRooms.splice(idx, 1);
  }
  
  // Assign treasure room
  if (availableRooms.length > 0 && floor < 10) {
    const idx = Math.floor(Math.random() * availableRooms.length);
    availableRooms[idx].type = ROOM_TYPE.TREASURE;
  }
  
  // Populate rooms with entities
  rooms.forEach(room => {
    if (room.type === ROOM_TYPE.MONSTER) {
      const enemyCount = 1 + Math.floor(Math.random() * Math.min(4, 1 + Math.floor(floor / 3)));
      for (let i = 0; i < enemyCount; i++) {
        room.entities.push(createMonster(floor));
      }
    } else if (room.type === ROOM_TYPE.NPC) {
      room.entities.push(createNPC(floor));
    } else if (room.type === ROOM_TYPE.TREASURE) {
      const item = createItem(floor);
      if (item) room.entities.push(item);
    } else if (room.type === ROOM_TYPE.BOSS) {
      room.entities.push(createBoss(floor));
    }
  });
  
  // Initialize fog of war
  const explored = Array(MAP_HEIGHT).fill(null).map(() => Array(MAP_WIDTH).fill(false));
  
  // Find hero start position
  const heroX = entranceRoom.centerX;
  const heroY = entranceRoom.centerY;
  
  // Reveal entrance room
  revealRoom(heroX, heroY, rooms, explored);
  
  return { tiles, rooms, heroX, heroY, explored, floor };
}

export function revealRoom(hx, hy, rooms, explored) {
  rooms.forEach(room => {
    if (hx >= room.x && hx < room.x + room.w && hy >= room.y && hy < room.y + room.h) {
      for (let y = room.y; y < room.y + room.h && y < MAP_HEIGHT; y++) {
        for (let x = room.x; x < room.x + room.w && x < MAP_WIDTH; x++) {
          explored[y][x] = true;
        }
      }
    }
  });
}

function createMonster(floor) {
  const tier = floor <= 2 ? 0 : floor <= 5 ? 1 : floor <= 8 ? 2 : 3;
  const names = [
    ['Rat', 'Giant Spider', 'Skeleton'],
    ['Goblin Warrior', 'Zombie', 'Dark Slime'],
    ['Stone Golem', 'Vampire Thrall', 'Shadow Wraith'],
    ['Death Knight', 'Arcane Horror', 'Corrupted Paladin'],
  ];
  const baseHP = 10 + floor * 8;
  const baseATK = 3 + floor * 2;
  const baseDEF = 1 + floor;
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    type: 'monster',
    name: names[tier][Math.floor(Math.random() * names[tier].length)],
    hp: baseHP + Math.floor(Math.random() * 10) - 5,
    maxHp: baseHP + Math.floor(Math.random() * 10) - 5,
    atk: baseATK + Math.floor(Math.random() * 3) - 1,
    def: baseDEF + Math.floor(Math.random() * 2) - 1,
    xp: 10 + floor * 5,
    gold: 5 + floor * 3,
  };
}

function createBoss(floor) {
  return {
    id: 'boss_' + floor,
    type: 'boss',
    name: 'The Dungeon Lord',
    hp: 200 + floor * 10,
    maxHp: 200 + floor * 10,
    atk: 28 + floor,
    def: 14 + Math.floor(floor / 2),
    xp: 200,
    gold: 100 + floor * 10,
  };
}

function createNPC(floor) {
  const roles = ['Wandering Scholar', 'Cursed Merchant', 'Fallen Knight', 'Whispering Spirit'];
  return {
    id: Math.random().toString(36).substr(2, 9),
    type: 'npc',
    name: roles[Math.floor(Math.random() * roles.length)],
    role: roles[Math.floor(Math.random() * roles.length)],
    dialogue: [],
    knows: 'the secrets of the dungeon and the nature of the villain',
  };
}

function createItem(floor) {
  const items = [
    { name: 'Health Potion', type: 'consumable', effect: { hp: 20 }, rarity: 'common' },
    { name: 'Iron Sword', type: 'weapon', effect: { atk: 4 }, rarity: 'common' },
    { name: 'Leather Armour', type: 'armour', effect: { def: 3 }, rarity: 'common' },
    { name: 'Greater Health Potion', type: 'consumable', effect: { hp: 45 }, rarity: 'uncommon' },
    { name: 'Enchanted Blade', type: 'weapon', effect: { atk: 7 }, rarity: 'uncommon' },
    { name: 'Chain Mail', type: 'armour', effect: { def: 6 }, rarity: 'uncommon' },
    { name: 'Ring of Vitality', type: 'accessory', effect: { maxHp: 15 }, rarity: 'uncommon' },
  ];
  
  const floorItems = items.filter(i => {
    if (floor <= 2) return i.rarity === 'common';
    if (floor <= 5) return i.rarity === 'common' || i.rarity === 'uncommon';
    return true;
  });
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    type: 'item',
    ...floorItems[Math.floor(Math.random() * floorItems.length)],
  };
}
