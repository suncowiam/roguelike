import { useState, useEffect, useCallback, useRef } from 'react';

// ═══════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════

const MAP_WIDTH = 80;
const MAP_HEIGHT = 40;
const MIN_ROOM_SIZE = 5;
const MAX_ROOM_SIZE = 12;
const TILE_SIZE = 16;

const TILE = { FLOOR: 0, WALL: 1, DOOR: 2, STAIRS_UP: 3, STAIRS_DOWN: 4, CORRIDOR: 5 };
const ROOM_TYPE = { ENTRANCE: 'entrance', MONSTER: 'monster', NPC: 'npc', TREASURE: 'treasure', BOSS: 'boss', EMPTY: 'empty' };
const SCENE = { TITLE: 'title', FLOOR: 'floor', COMBAT: 'combat', NPC: 'npc', INVENTORY: 'inventory', GAMEOVER: 'gameover', VICTORY: 'victory' };

const COLORS = {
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

// ═══════════════════════════════════════════════════════════════
// BSP MAP GENERATION
// ═══════════════════════════════════════════════════════════════

function generateMap(floor) {
  const tiles = Array(MAP_HEIGHT).fill(null).map(() => Array(MAP_WIDTH).fill(TILE.WALL));
  const rooms = [];
  const ROOM_GAP = 2; // Minimum gap between rooms
  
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
    // Connect from edge to edge, not center to center
    // Choose connection points on the facing edges
    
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

function revealRoom(hx, hy, rooms, explored) {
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

// ═══════════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════════

const createPlayer = () => ({
  name: 'Adventurer',
  hp: 50,
  maxHp: 50,
  atk: 8,
  def: 3,
  level: 1,
  xp: 0,
  xpToLevel: 100,
  gold: 0,
  str: 5,
  int: 5,
  dex: 5,
  con: 5,
  inventory: [],
  equipment: { weapon: null, armour: null, accessory: null },
});

const LEVEL_XP = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700];

// ═══════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════

function TitleScreen({ onStart }) {
  function handleClick() {
    console.log('Button clicked, calling onStart');
    onStart();
  }
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #1A1208 0%, #050302 70%)',
      textAlign: 'center',
      padding: 20,
    }}>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: '#6A5A40', letterSpacing: '0.3em', marginBottom: 8 }}>
        THE DESCENT BEGINS
      </div>
      <h1 style={{
        fontFamily: "'Cinzel', serif",
        fontSize: 'clamp(48px, 10vw, 80px)',
        color: '#C9A352',
        textShadow: '0 0 40px #C9A35244, 0 4px 8px #000',
        marginBottom: 16,
        letterSpacing: '0.1em',
      }}>
        DESCENT
      </h1>
      <p style={{ fontSize: 18, color: '#9A8A6A', maxWidth: 500, lineHeight: 1.8, marginBottom: 40, fontStyle: 'italic' }}>
        Ten floors lie between you and the villain that destroyed your world.
        Each floor is procedurally generated. Each story is unique.
        Will you survive the descent?
      </p>
      <button
        id="start-btn"
        onClick={() => {
          console.log('Button clicked!');
          // Force re-render by triggering state update
          window.__gameStarted = true;
          onStart();
        }}
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 16,
          padding: '16px 48px',
          background: '#2A1F14',
          border: '2px solid #C9A352',
          borderRadius: 4,
          color: '#C9A352',
          cursor: 'pointer',
          letterSpacing: '0.15em',
          boxShadow: '0 4px 20px #C9A35222',
        }}
      >
        BEGIN DESCENT
      </button>
      <div style={{ marginTop: 60, fontSize: 12, color: '#3A2A1A' }}>
        ↑ ↓ ← → or WASD to move · Enter to interact
      </div>
    </div>
  );
}

function MapView({ map, player, onMove, onInteract }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const scale = 1;
    
    canvas.width = MAP_WIDTH * TILE_SIZE * scale;
    canvas.height = MAP_HEIGHT * TILE_SIZE * scale;
    
    ctx.fillStyle = COLORS.fog;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const tileChars = ['·', '█', '+', '<', '>', '·'];
    const tileColors = [COLORS.floor, COLORS.wall, COLORS.door, COLORS.stairsUp, COLORS.stairsDown, COLORS.corridor];
    
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (!map.explored[y][x]) continue;
        
        const tile = map.tiles[y][x];
        
        // Draw tile background
        ctx.fillStyle = tileColors[tile];
        ctx.fillRect(x * TILE_SIZE * scale, y * TILE_SIZE * scale, TILE_SIZE * scale, TILE_SIZE * scale);
        
        // Draw tile content
        ctx.fillStyle = tile === TILE.WALL ? '#0A0806' : '#5A4A30';
        ctx.font = `${12 * scale}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          tileChars[tile],
          (x + 0.5) * TILE_SIZE * scale,
          (y + 0.5) * TILE_SIZE * scale
        );
      }
    }
    
    // Draw room entities
    map.rooms.forEach(room => {
      if (!map.explored[room.centerY][room.centerX]) return;
      
      room.entities.forEach(entity => {
        if (entity.type === 'monster') {
          ctx.fillStyle = COLORS.monster;
          ctx.font = `bold ${14 * scale}px monospace`;
          ctx.fillText('☠', (room.centerX + 0.5) * TILE_SIZE * scale, (room.centerY + 0.5) * TILE_SIZE * scale);
        } else if (entity.type === 'npc') {
          ctx.fillStyle = COLORS.npc;
          ctx.font = `${14 * scale}px monospace`;
          ctx.fillText('♦', (room.centerX + 0.5) * TILE_SIZE * scale, (room.centerY + 0.5) * TILE_SIZE * scale);
        } else if (entity.type === 'item') {
          ctx.fillStyle = COLORS.item;
          ctx.font = `${14 * scale}px monospace`;
          ctx.fillText('◈', (room.centerX + 0.5) * TILE_SIZE * scale, (room.centerY + 0.5) * TILE_SIZE * scale);
        } else if (entity.type === 'boss') {
          ctx.fillStyle = '#6B0E0E';
          ctx.font = `bold ${16 * scale}px monospace`;
          ctx.fillText('★', (room.centerX + 0.5) * TILE_SIZE * scale, (room.centerY + 0.5) * TILE_SIZE * scale);
        }
      });
    });
    
    // Draw hero
    ctx.fillStyle = COLORS.hero;
    ctx.font = `bold ${16 * scale}px monospace`;
    ctx.fillText('@', (map.heroX + 0.5) * TILE_SIZE * scale, (map.heroY + 0.5) * TILE_SIZE * scale);
    
  }, [map]);
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      const moves = {
        ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
        w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
        W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
      };
      
      if (moves[e.key]) {
        e.preventDefault();
        onMove(moves[e.key][0], moves[e.key][1]);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onInteract();
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        onInteract('inventory');
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onMove, onInteract]);
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <canvas
        ref={canvasRef}
        style={{
          border: '2px solid #2C1F13',
          borderRadius: 4,
          imageRendering: 'pixelated',
          maxWidth: '100%',
          height: 'auto',
        }}
      />
      <div style={{ fontSize: 12, color: '#6A5A40', textAlign: 'center' }}>
        ↑↓←→ Move · Enter Interact · I Inventory
      </div>
    </div>
  );
}

function PlayerHUD({ player, floor, monstersRemaining }) {
  const hpPercent = (player.hp / player.maxHp) * 100;
  const xpPercent = (player.xp / LEVEL_XP[player.level]) * 100;
  
  return (
    <div style={{
      display: 'flex',
      gap: 24,
      padding: '12px 20px',
      background: '#0A0806',
      borderBottom: '1px solid #2C1F13',
      flexWrap: 'wrap',
      justifyContent: 'center',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#C9A352', fontFamily: "'Cinzel', serif", fontSize: 14 }}>{player.name}</span>
        <span style={{ color: '#6A5A40', fontSize: 12 }}>Lv.{player.level}</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#8B1A1A' }}>❤</span>
        <div style={{ width: 120, height: 12, background: '#1A1208', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{
            width: `${hpPercent}%`,
            height: '100%',
            background: hpPercent > 50 ? '#3A8A3A' : hpPercent > 25 ? '#C9A352' : '#8B1A1A',
            transition: 'width 0.3s, background 0.3s',
          }} />
        </div>
        <span style={{ color: '#9A8A6A', fontSize: 11, minWidth: 60 }}>{player.hp}/{player.maxHp}</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#C9A352' }}>✦</span>
        <div style={{ width: 80, height: 8, background: '#1A1208', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ width: `${xpPercent}%`, height: '100%', background: '#C9A352', transition: 'width 0.3s' }} />
        </div>
        <span style={{ color: '#9A8A6A', fontSize: 11 }}>XP</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ color: '#9A8A6A', fontSize: 12 }}>
          ⚔ {player.atk} · 🛡 {player.def}
        </span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#C9A352' }}>●</span>
        <span style={{ color: '#9A8A6A', fontSize: 12 }}>{player.gold}g</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: '#2E7BAE' }}>⬇</span>
        <span style={{ color: '#9A8A6A', fontSize: 12 }}>Floor {floor}</span>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: monstersRemaining > 0 ? '#8B1A1A' : '#3A8A3A' }}>☠</span>
        <span style={{ color: '#9A8A6A', fontSize: 12 }}>
          {monstersRemaining > 0 ? `${monstersRemaining} remaining` : 'Clear!'}
        </span>
      </div>
    </div>
  );
}

function CombatView({ enemy, player, combatLog, onAttack, onFlee, combatPhase }) {
  return (
    <div style={{
      maxWidth: 600,
      margin: '0 auto',
      padding: 24,
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 24, color: '#8B1A1A', marginBottom: 8 }}>
          ⚔ COMBAT ⚔
        </div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 18, color: '#C9A352' }}>
          {enemy.name}
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{
          background: '#0A0806',
          border: '2px solid #8B1A1A',
          borderRadius: 4,
          padding: 16,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>☠</div>
          <div style={{ color: '#C9A352', fontFamily: "'Cinzel', serif", marginBottom: 8 }}>{enemy.name}</div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ width: '100%', height: 8, background: '#1A1208', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                width: `${(enemy.hp / enemy.maxHp) * 100}%`,
                height: '100%',
                background: '#8B1A1A',
                transition: 'width 0.3s',
              }} />
            </div>
            <div style={{ color: '#9A8A6A', fontSize: 11, marginTop: 4 }}>{enemy.hp}/{enemy.maxHp} HP</div>
          </div>
          <div style={{ color: '#9A8A6A', fontSize: 12 }}>
            ⚔ ATK {enemy.atk} · 🛡 DEF {enemy.def}
          </div>
        </div>
        
        <div style={{
          background: '#0A0806',
          border: '2px solid #C9A352',
          borderRadius: 4,
          padding: 16,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🧙</div>
          <div style={{ color: '#C9A352', fontFamily: "'Cinzel', serif", marginBottom: 8 }}>{player.name}</div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ width: '100%', height: 8, background: '#1A1208', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                width: `${(player.hp / player.maxHp) * 100}%`,
                height: '100%',
                background: player.hp > player.maxHp * 0.5 ? '#3A8A3A' : player.hp > player.maxHp * 0.25 ? '#C9A352' : '#8B1A1A',
                transition: 'width 0.3s',
              }} />
            </div>
            <div style={{ color: '#9A8A6A', fontSize: 11, marginTop: 4 }}>{player.hp}/{player.maxHp} HP</div>
          </div>
          <div style={{ color: '#9A8A6A', fontSize: 12 }}>
            ⚔ ATK {player.atk} · 🛡 DEF {player.def}
          </div>
        </div>
      </div>
      
      <div style={{
        background: '#0A0806',
        border: '1px solid #2C1F13',
        borderRadius: 4,
        padding: 12,
        maxHeight: 150,
        overflowY: 'auto',
      }}>
        {combatLog.map((log, i) => (
          <div key={i} style={{
            color: log.type === 'damage' ? '#8B1A1A' : log.type === 'player_damage' ? '#3A8A3A' : '#9A8A6A',
            fontSize: 12,
            padding: '4px 0',
            borderBottom: i < combatLog.length - 1 ? '1px solid #150F09' : 'none',
          }}>
            {log.text}
          </div>
        ))}
        {combatLog.length === 0 && (
          <div style={{ color: '#6A5A40', fontSize: 12, fontStyle: 'italic' }}>
            The battle begins...
          </div>
        )}
      </div>
      
      {combatPhase === 'active' && (
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button
            onClick={onAttack}
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 14,
              padding: '12px 32px',
              background: 'linear-gradient(180deg, #3A1A1A 0%, #2A0A0A 100%)',
              border: '2px solid #8B1A1A',
              borderRadius: 4,
              color: '#C9A352',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            ⚔ ATTACK
          </button>
          <button
            onClick={onFlee}
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 14,
              padding: '12px 32px',
              background: 'linear-gradient(180deg, #2A1F14 0%, #1A1208 100%)',
              border: '2px solid #4A3A2A',
              borderRadius: 4,
              color: '#9A8A6A',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            ← FLEE
          </button>
        </div>
      )}
    </div>
  );
}

function NPCView({ npc, messages, inputValue, onInputChange, onSend, onClose, loading }) {
  return (
    <div style={{
      maxWidth: 600,
      margin: '0 auto',
      padding: 24,
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>♦</div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 20, color: '#7B4AAA' }}>{npc.name}</div>
        <div style={{ color: '#6A5A40', fontSize: 12, fontStyle: 'italic' }}>{npc.role}</div>
      </div>
      
      <div style={{
        background: '#0A0806',
        border: '1px solid #2C1F13',
        borderRadius: 4,
        padding: 12,
        maxHeight: 300,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}>
        {messages.length === 0 && (
          <div style={{ color: '#6A5A40', fontSize: 12, fontStyle: 'italic', textAlign: 'center', padding: 20 }}>
            You approach {npc.name}...
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: msg.from === 'player' ? 'flex-end' : 'flex-start',
            gap: 4,
          }}>
            <div style={{
              maxWidth: '80%',
              padding: '8px 12px',
              borderRadius: 8,
              background: msg.from === 'player' ? '#1A2A1A' : '#1A1A2A',
              border: msg.from === 'player' ? '1px solid #2A3A2A' : '1px solid #2A1A3A',
            }}>
              <div style={{ color: msg.from === 'player' ? '#9A8A6A' : '#B090C0', fontSize: 11, marginBottom: 2 }}>
                {msg.from === 'player' ? 'You' : npc.name}
              </div>
              <div style={{ color: '#D4C5A0', fontSize: 13, lineHeight: 1.5 }}>{msg.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ color: '#6A5A40', fontSize: 12, fontStyle: 'italic' }}>
            {npc.name} is thinking...
          </div>
        )}
      </div>
      
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={inputValue}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !loading && inputValue.trim() && onSend()}
          placeholder={`Speak to ${npc.name}...`}
          disabled={loading}
          style={{
            flex: 1,
            padding: '10px 14px',
            background: '#0A0806',
            border: '1px solid #2C1F13',
            borderRadius: 4,
            color: '#D4C5A0',
            fontSize: 13,
            fontFamily: "'IM Fell English', serif",
            outline: 'none',
          }}
        />
        <button
          onClick={onSend}
          disabled={loading || !inputValue.trim()}
          style={{
            padding: '10px 20px',
            background: '#1A2A1A',
            border: '1px solid #2A3A2A',
            borderRadius: 4,
            color: loading ? '#4A3A2A' : '#3A8A3A',
            fontFamily: "'Cinzel', serif",
            fontSize: 12,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          SEND
        </button>
      </div>
      
      <button
        onClick={onClose}
        style={{
          padding: '8px 16px',
          background: 'transparent',
          border: '1px solid #2C1F13',
          borderRadius: 4,
          color: '#6A5A40',
          fontSize: 12,
          cursor: 'pointer',
          alignSelf: 'center',
        }}
      >
        ← Return to Map
      </button>
    </div>
  );
}

function InventoryView({ player, onUseItem, onEquipItem, onUnequipItem, onClose }) {
  return (
    <div style={{
      maxWidth: 600,
      margin: '0 auto',
      padding: 24,
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 20, color: '#C9A352' }}>⚒ INVENTORY ⚒</div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div>
          <div style={{ color: '#6A5A40', fontSize: 12, marginBottom: 8, fontFamily: "'Cinzel', serif" }}>EQUIPPED</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { slot: 'weapon', label: 'Weapon', icon: '⚔' },
              { slot: 'armour', label: 'Armour', icon: '🛡' },
              { slot: 'accessory', label: 'Accessory', icon: '◈' },
            ].map(eq => (
              <div key={eq.slot} style={{
                background: '#0A0806',
                border: '1px solid #2C1F13',
                borderRadius: 4,
                padding: 10,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ color: '#C9A352' }}>{eq.icon}</span>
                  <span style={{ color: '#9A8A6A', fontSize: 12 }}>{eq.label}</span>
                </div>
                {player.equipment[eq.slot] ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: '#D4C5A0', fontSize: 12 }}>{player.equipment[eq.slot].name}</span>
                    <button
                      onClick={() => onUnequipItem(eq.slot)}
                      style={{
                        padding: '2px 6px',
                        background: '#1A0A0A',
                        border: '1px solid #3A1A1A',
                        borderRadius: 2,
                        color: '#8B1A1A',
                        fontSize: 10,
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <span style={{ color: '#3A2A1A', fontSize: 11 }}>Empty</span>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <div style={{ color: '#6A5A40', fontSize: 12, marginBottom: 8, fontFamily: "'Cinzel', serif" }}>BAG ({player.inventory.length}/8)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
            {player.inventory.length === 0 && (
              <div style={{ color: '#3A2A1A', fontSize: 12, fontStyle: 'italic', padding: 20, textAlign: 'center' }}>
                Your bag is empty.
              </div>
            )}
            {player.inventory.map((item, i) => (
              <div key={item.id} style={{
                background: '#0A0806',
                border: '1px solid #2C1F13',
                borderRadius: 4,
                padding: 8,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <div style={{ color: '#D4C5A0', fontSize: 12 }}>{item.name}</div>
                  <div style={{ color: '#6A5A40', fontSize: 10 }}>
                    {item.type === 'consumable' && item.effect.hp && `+${item.effect.hp} HP`}
                    {item.type === 'weapon' && `+${item.effect.atk} ATK`}
                    {item.type === 'armour' && `+${item.effect.def} DEF`}
                    {item.type === 'accessory' && `+${item.effect.maxHp} MAX HP`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {item.type === 'consumable' && (
                    <button
                      onClick={() => onUseItem(i)}
                      style={{
                        padding: '4px 8px',
                        background: '#1A2A1A',
                        border: '1px solid #2A3A2A',
                        borderRadius: 2,
                        color: '#3A8A3A',
                        fontSize: 10,
                        cursor: 'pointer',
                      }}
                    >
                      Use
                    </button>
                  )}
                  {(item.type === 'weapon' || item.type === 'armour' || item.type === 'accessory') && (
                    <button
                      onClick={() => onEquipItem(i)}
                      style={{
                        padding: '4px 8px',
                        background: '#1A2A2A',
                        border: '1px solid #2A3A3A',
                        borderRadius: 2,
                        color: '#2E7BAE',
                        fontSize: 10,
                        cursor: 'pointer',
                      }}
                    >
                      Equip
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <button
        onClick={onClose}
        style={{
          padding: '8px 16px',
          background: 'transparent',
          border: '1px solid #2C1F13',
          borderRadius: 4,
          color: '#6A5A40',
          fontSize: 12,
          cursor: 'pointer',
          alignSelf: 'center',
        }}
      >
        ← Return to Map
      </button>
    </div>
  );
}

function GameOverScreen({ player, floor, onRestart }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 20,
    }}>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: '#8B1A1A', letterSpacing: '0.3em', marginBottom: 8 }}>
        FALLEN
      </div>
      <h1 style={{
        fontFamily: "'Cinzel', serif",
        fontSize: 'clamp(36px, 8vw, 60px)',
        color: '#8B1A1A',
        textShadow: '0 0 40px #8B1A1A44',
        marginBottom: 16,
      }}>
        YOU HAVE DIED
      </h1>
      <p style={{ color: '#9A8A6A', maxWidth: 400, lineHeight: 1.8, marginBottom: 16, fontStyle: 'italic' }}>
        The dungeon claims another soul. Your journey ended on floor {floor}.
      </p>
      <div style={{ color: '#6A5A40', fontSize: 12, marginBottom: 40 }}>
        Level {player.level} · {player.gold}g collected
      </div>
      <button
        onClick={onRestart}
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 14,
          padding: '14px 40px',
          background: 'linear-gradient(180deg, #2A1A1A 0%, #1A0A0A 100%)',
          border: '2px solid #8B1A1A',
          borderRadius: 4,
          color: '#C9A352',
          cursor: 'pointer',
          letterSpacing: '0.1em',
        }}
      >
        TRY AGAIN
      </button>
    </div>
  );
}

function VictoryScreen({ player, onRestart }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 20,
      background: 'radial-gradient(ellipse at center, #1A1A0A 0%, #050302 70%)',
    }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>★</div>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: '#C9A352', letterSpacing: '0.3em', marginBottom: 8 }}>
        VICTORIOUS
      </div>
      <h1 style={{
        fontFamily: "'Cinzel', serif",
        fontSize: 'clamp(36px, 8vw, 60px)',
        color: '#C9A352',
        textShadow: '0 0 40px #C9A35244',
        marginBottom: 16,
      }}>
        THE DESCENT IS COMPLETE
      </h1>
      <p style={{ color: '#9A8A6A', maxWidth: 500, lineHeight: 1.8, marginBottom: 24, fontStyle: 'italic' }}>
        You have vanquished the Dungeon Lord and emerged from the depths victorious.
        Your legend will be remembered for ages to come.
      </p>
      <div style={{ color: '#C9A352', fontSize: 16, marginBottom: 8 }}>
        Level {player.level} · {player.gold}g
      </div>
      <div style={{ color: '#6A5A40', fontSize: 12, marginBottom: 40 }}>
        Final Stats: ⚔ {player.atk} ATK · 🛡 {player.def} DEF · ❤ {player.maxHp} HP
      </div>
      <button
        onClick={onRestart}
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 14,
          padding: '14px 40px',
          background: 'linear-gradient(180deg, #2A1F14 0%, #1A1208 100%)',
          border: '2px solid #C9A352',
          borderRadius: 4,
          color: '#C9A352',
          cursor: 'pointer',
          letterSpacing: '0.1em',
        }}
      >
        DESCEND AGAIN
      </button>
    </div>
  );
}

function FloorEvent({ floor, onClose }) {
  const events = [
    'A cold wind blows from the depths below...',
    'The walls seem to pulse with dark energy.',
    'You hear distant sounds of battle echoing.',
    'The air grows thick with the stench of decay.',
    'Ancient runes glow faintly on the walls.',
    'Your torch flickers, casting dancing shadows.',
  ];
  
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(5, 3, 2, 0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      animation: 'fadeIn 0.5s',
    }}>
      <div style={{
        background: '#0A0806',
        border: '2px solid #C9A352',
        borderRadius: 4,
        padding: 32,
        maxWidth: 500,
        textAlign: 'center',
      }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: '#6A5A40', marginBottom: 8 }}>
          FLOOR {floor}
        </div>
        <div style={{
          fontFamily: "'IM Fell English', serif",
          fontSize: 18,
          color: '#D4C5A0',
          fontStyle: 'italic',
          lineHeight: 1.8,
          marginBottom: 24,
        }}>
          "{events[Math.floor(Math.random() * events.length)]}"
        </div>
        <button
          onClick={onClose}
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 12,
            padding: '10px 24px',
            background: '#1A1208',
            border: '1px solid #C9A352',
            borderRadius: 4,
            color: '#C9A352',
            cursor: 'pointer',
          }}
        >
          CONTINUE
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN GAME COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function Game() {
  const [scene, setScene] = useState(SCENE.TITLE);
  const [floor, setFloor] = useState(1);
  const [map, setMap] = useState(null);
  const [player, setPlayer] = useState(createPlayer());
  const [combat, setCombat] = useState(null);
  const [combatLog, setCombatLog] = useState([]);
  const [npcState, setNpcState] = useState(null);
  const [showFloorEvent, setShowFloorEvent] = useState(false);
  const [message, setMessage] = useState(null);
  
  const startGame = useCallback(() => {
    setFloor(1);
    setPlayer(createPlayer());
    const newMap = generateMap(1);
    setMap(newMap);
    setScene(SCENE.FLOOR);
    setShowFloorEvent(true);
  }, []);
  
  const moveHero = useCallback((dx, dy) => {
    if (!map || scene !== SCENE.FLOOR) return;
    
    const newX = map.heroX + dx;
    const newY = map.heroY + dy;
    
    if (newX < 0 || newX >= MAP_WIDTH || newY < 0 || newY >= MAP_HEIGHT) return;
    
    const tile = map.tiles[newY][newX];
    if (tile === TILE.WALL) return;
    
    // Check for entities
    const currentRoom = map.rooms.find(r => 
      map.heroX >= r.x && map.heroX < r.x + r.w &&
      map.heroY >= r.y && map.heroY < r.y + r.h
    );
    
    const targetRoom = map.rooms.find(r => 
      newX >= r.x && newX < r.x + r.w &&
      newY >= r.y && newY < r.y + r.h
    );
    
    // Moving to new room
    if (targetRoom && targetRoom !== currentRoom) {
      revealRoom(newX, newY, map.rooms, map.explored);
      
      if (targetRoom.type === ROOM_TYPE.MONSTER && !targetRoom.cleared) {
        const enemy = targetRoom.entities.find(e => e.type === 'monster');
        if (enemy) {
          setCombat({ enemy, room: targetRoom, enemyIndex: targetRoom.entities.indexOf(enemy) });
          setCombatLog([]);
          setScene(SCENE.COMBAT);
          setMap(prev => ({ ...prev, heroX: newX, heroY: newY }));
          return;
        }
      }
      
      if (targetRoom.type === ROOM_TYPE.BOSS) {
        const boss = targetRoom.entities.find(e => e.type === 'boss');
        if (boss) {
          setCombat({ enemy: boss, room: targetRoom, enemyIndex: 0 });
          setCombatLog([]);
          setScene(SCENE.COMBAT);
          setMap(prev => ({ ...prev, heroX: newX, heroY: newY }));
          return;
        }
      }
      
      if (targetRoom.type === ROOM_TYPE.NPC) {
        const npc = targetRoom.entities.find(e => e.type === 'npc');
        if (npc) {
          setNpcState({ npc, messages: [], loading: false, input: '' });
          setScene(SCENE.NPC);
          setMap(prev => ({ ...prev, heroX: newX, heroY: newY }));
          return;
        }
      }
      
      if (targetRoom.type === ROOM_TYPE.TREASURE) {
        const item = targetRoom.entities.find(e => e.type === 'item');
        if (item && player.inventory.length < 8) {
          setPlayer(prev => ({
            ...prev,
            inventory: [...prev.inventory, item],
          }));
          targetRoom.entities = targetRoom.entities.filter(e => e.type !== 'item');
          setMessage(`Found: ${item.name}!`);
          setTimeout(() => setMessage(null), 2000);
        }
      }
      
      // Stairs
      if (tile === TILE.STAIRS_UP) {
        // Would go back to previous floor - not implemented in prototype
        setMessage('You cannot go back...');
        setTimeout(() => setMessage(null), 2000);
        return;
      }
      
      if (tile === TILE.STAIRS_DOWN) {
        // Check if all monsters cleared
        const monstersRemaining = map.rooms
          .filter(r => r.type === ROOM_TYPE.MONSTER || r.type === ROOM_TYPE.BOSS)
          .reduce((count, r) => count + r.entities.filter(e => e.type === 'monster' || e.type === 'boss').length, 0);
        
        if (monstersRemaining > 0) {
          setMessage('Clear all enemies before descending!');
          setTimeout(() => setMessage(null), 2000);
          return;
        }
        
        const nextFloor = floor + 1;
        if (nextFloor > 10) {
          setScene(SCENE.VICTORY);
          return;
        }
        
        setFloor(nextFloor);
        const newMap = generateMap(nextFloor);
        setMap(newMap);
        setShowFloorEvent(true);
        return;
      }
    }
    
    setMap(prev => ({ ...prev, heroX: newX, heroY: newY }));
  }, [map, scene, floor, player.inventory.length]);
  
  const handleInteract = useCallback((action) => {
    if (!map) return;
    
    if (action === 'inventory') {
      setScene(SCENE.INVENTORY);
      return;
    }
    
    // Check current room for interactables
    const room = map.rooms.find(r => 
      map.heroX >= r.x && map.heroX < r.x + r.w &&
      map.heroY >= r.y && map.heroY < r.y + r.h
    );
    
    if (room) {
      if (room.type === ROOM_TYPE.NPC && room.entities.some(e => e.type === 'npc')) {
        const npc = room.entities.find(e => e.type === 'npc');
        setNpcState({ npc, messages: [], loading: false, input: '' });
        setScene(SCENE.NPC);
      }
    }
  }, [map]);
  
  const attack = useCallback(() => {
    if (!combat) return;
    
    const { enemy } = combat;
    
    // Player attacks
    const playerDmg = Math.max(1, player.atk - enemy.def + Math.floor(Math.random() * 9) - 4);
    const isCrit = Math.random() < 0.15;
    const finalDmg = isCrit ? Math.floor(playerDmg * 1.8) : playerDmg;
    
    const newEnemyHp = Math.max(0, enemy.hp - finalDmg);
    
    setCombatLog(prev => [...prev, {
      type: 'player_damage',
      text: `You ${isCrit ? 'CRIT ' : ''}deal ${finalDmg} damage!`
    }]);
    
    if (newEnemyHp <= 0) {
      // Enemy defeated
      setCombatLog(prev => [...prev, {
        type: 'victory',
        text: `${enemy.name} defeated! +${enemy.xp} XP, +${enemy.gold}g`
      }]);
      
      setPlayer(prev => {
        const newXp = prev.xp + enemy.xp;
        const newGold = prev.gold + enemy.gold;
        let newPlayer = { ...prev, xp: newXp, gold: newGold };
        
        // Check level up
        if (newXp >= LEVEL_XP[newPlayer.level] && newPlayer.level < 10) {
          newPlayer.level += 1;
          newPlayer.maxHp += 10;
          newPlayer.hp = Math.min(newPlayer.hp + 10, newPlayer.maxHp);
          newPlayer.atk += 2;
          newPlayer.def += 1;
          newPlayer.xpToLevel = LEVEL_XP[newPlayer.level] || 9999;
          setCombatLog(log => [...log, {
            type: 'levelup',
            text: `LEVEL UP! You are now level ${newPlayer.level}!`
          }]);
        }
        
        return newPlayer;
      });
      
      // Remove enemy from room
      const room = combat.room;
      room.entities = room.entities.filter(e => e.id !== enemy.id);
      if (!room.entities.some(e => e.type === 'monster' || e.type === 'boss')) {
        room.cleared = true;
      }
      
      setTimeout(() => {
        setCombat(null);
        setScene(SCENE.FLOOR);
      }, 1500);
      
      setCombat(prev => ({ ...prev, enemy: { ...enemy, hp: 0 } }));
      return;
    }
    
    // Enemy attacks back
    const enemyDmg = Math.max(1, enemy.atk - player.def + Math.floor(Math.random() * 9) - 4);
    const newPlayerHp = Math.max(0, player.hp - enemyDmg);
    
    setCombatLog(prev => [...prev, {
      type: 'damage',
      text: `${enemy.name} deals ${enemyDmg} damage!`
    }]);
    
    if (newPlayerHp <= 0) {
      setCombatLog(prev => [...prev, {
        type: 'death',
        text: 'You have fallen...'
      }]);
      setTimeout(() => setScene(SCENE.GAMEOVER), 1500);
    }
    
    setPlayer(prev => ({ ...prev, hp: newPlayerHp }));
    setCombat(prev => ({ ...prev, enemy: { ...enemy, hp: newEnemyHp } }));
  }, [combat, player]);
  
  const flee = useCallback(() => {
    setCombat(null);
    setCombatLog([]);
    setScene(SCENE.FLOOR);
  }, []);
  
  const sendNpcMessage = useCallback(() => {
    if (!npcState || !npcState.input.trim()) return;
    
    const msg = npcState.input;
    setNpcState(prev => ({ ...prev, messages: [...prev.messages, { from: 'player', text: msg }], input: '', loading: true }));
    
    // Simulated AI response
    const responses = [
      "The dungeon holds many secrets, traveler. Seek the stairs when you are ready.",
      "I have seen the villain's power grow. Be wary on the deeper floors.",
      "The darkness here is ancient. It hungers for souls such as yours.",
      "I was once like you, brave adventurer. Now I am bound to these walls.",
      "Do not trust the shadows. They whisper lies to those who listen.",
    ];
    
    setTimeout(() => {
      setNpcState(prev => ({
        ...prev,
        messages: [...prev.messages, { from: 'npc', text: responses[Math.floor(Math.random() * responses.length)] }],
        loading: false,
      }));
    }, 1000 + Math.random() * 1000);
  }, [npcState]);
  
  const useItem = useCallback((index) => {
    const item = player.inventory[index];
    if (!item || item.type !== 'consumable') return;
    
    setPlayer(prev => {
      let newHp = prev.hp;
      if (item.effect.hp) {
        newHp = Math.min(prev.maxHp, prev.hp + item.effect.hp);
      }
      
      return {
        ...prev,
        hp: newHp,
        inventory: prev.inventory.filter((_, i) => i !== index),
      };
    });
    
    setMessage(`Used ${item.name}!`);
    setTimeout(() => setMessage(null), 1500);
  }, [player.inventory]);
  
  const equipItem = useCallback((index) => {
    const item = player.inventory[index];
    if (!item || !['weapon', 'armour', 'accessory'].includes(item.type)) return;
    
    setPlayer(prev => {
      const slot = item.type;
      const oldItem = prev.equipment[slot];
      
      let newAtk = prev.atk;
      let newDef = prev.def;
      let newMaxHp = prev.maxHp;
      
      // Remove old equipment bonuses
      if (oldItem) {
        if (oldItem.effect.atk) newAtk -= oldItem.effect.atk;
        if (oldItem.effect.def) newDef -= oldItem.effect.def;
        if (oldItem.effect.maxHp) newMaxHp -= oldItem.effect.maxHp;
      }
      
      // Add new equipment bonuses
      if (item.effect.atk) newAtk += item.effect.atk;
      if (item.effect.def) newDef += item.effect.def;
      if (item.effect.maxHp) newMaxHp += item.effect.maxHp;
      
      const newInventory = [...prev.inventory];
      if (oldItem) {
        newInventory[index] = oldItem;
      } else {
        newInventory.splice(index, 1);
      }
      
      return {
        ...prev,
        atk: newAtk,
        def: newDef,
        maxHp: newMaxHp,
        hp: Math.min(prev.hp, newMaxHp),
        inventory: newInventory,
        equipment: { ...prev.equipment, [slot]: item },
      };
    });
    
    setMessage(`Equipped ${item.name}!`);
    setTimeout(() => setMessage(null), 1500);
  }, [player.inventory]);
  
  const unequipItem = useCallback((slot) => {
    const item = player.equipment[slot];
    if (!item || player.inventory.length >= 8) return;
    
    setPlayer(prev => {
      let newAtk = prev.atk;
      let newDef = prev.def;
      let newMaxHp = prev.maxHp;
      
      if (item.effect.atk) newAtk -= item.effect.atk;
      if (item.effect.def) newDef -= item.effect.def;
      if (item.effect.maxHp) newMaxHp -= item.effect.maxHp;
      
      return {
        ...prev,
        atk: newAtk,
        def: newDef,
        maxHp: newMaxHp,
        hp: Math.min(prev.hp, newMaxHp),
        inventory: [...prev.inventory, item],
        equipment: { ...prev.equipment, [slot]: null },
      };
    });
    
    setMessage(`Unequipped ${item.name}`);
    setTimeout(() => setMessage(null), 1500);
  }, [player.equipment]);
  
  const monstersRemaining = map ? map.rooms
    .filter(r => r.type === ROOM_TYPE.MONSTER || r.type === ROOM_TYPE.BOSS)
    .reduce((count, r) => count + r.entities.filter(e => e.type === 'monster' || e.type === 'boss').length, 0) : 0;
  
  return (
    <div style={{ minHeight: '100vh', background: '#050302' }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #2C1F13; border-radius: 2px; }
      `}</style>
      
      {scene === SCENE.TITLE && <TitleScreen onStart={startGame} />}
      
      {(scene === SCENE.FLOOR || scene === SCENE.COMBAT || scene === SCENE.NPC || scene === SCENE.INVENTORY) && map && (
        <>
          <PlayerHUD player={player} floor={floor} monstersRemaining={monstersRemaining} />
          
          {message && (
            <div style={{
              position: 'fixed',
              top: 80,
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#1A1208',
              border: '1px solid #C9A352',
              borderRadius: 4,
              padding: '8px 16px',
              color: '#C9A352',
              fontSize: 13,
              zIndex: 200,
              animation: 'fadeIn 0.2s',
            }}>
              {message}
            </div>
          )}
          
          {scene === SCENE.FLOOR && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}>
              <MapView map={map} player={player} onMove={moveHero} onInteract={handleInteract} />
            </div>
          )}
          
          {scene === SCENE.COMBAT && combat && (
            <CombatView
              enemy={combat.enemy}
              player={player}
              combatLog={combatLog}
              onAttack={attack}
              onFlee={flee}
              combatPhase={combat.enemy.hp > 0 ? 'active' : 'won'}
            />
          )}
          
          {scene === SCENE.NPC && npcState && (
            <NPCView
              npc={npcState.npc}
              messages={npcState.messages}
              inputValue={npcState.input}
              onInputChange={val => setNpcState(prev => ({ ...prev, input: val }))}
              onSend={sendNpcMessage}
              onClose={() => { setNpcState(null); setScene(SCENE.FLOOR); }}
              loading={npcState.loading}
            />
          )}
          
          {scene === SCENE.INVENTORY && (
            <InventoryView
              player={player}
              onUseItem={useItem}
              onEquipItem={equipItem}
              onUnequipItem={unequipItem}
              onClose={() => setScene(SCENE.FLOOR)}
            />
          )}
        </>
      )}
      
      {scene === SCENE.GAMEOVER && <GameOverScreen player={player} floor={floor} onRestart={startGame} />}
      {scene === SCENE.VICTORY && <VictoryScreen player={player} onRestart={startGame} />}
      
      {showFloorEvent && (
        <FloorEvent floor={floor} onClose={() => setShowFloorEvent(false)} />
      )}
    </div>
  );
}
