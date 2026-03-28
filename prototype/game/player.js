// ═══════════════════════════════════════════════════════════════
// PLAYER STATE MANAGEMENT
// ═══════════════════════════════════════════════════════════════

import { LEVEL_XP } from './constants.js';

export const createPlayer = () => ({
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

export function levelUpPlayer(player) {
  if (player.xp >= LEVEL_XP[player.level] && player.level < 10) {
    return {
      ...player,
      level: player.level + 1,
      maxHp: player.maxHp + 10,
      hp: Math.min(player.hp + 10, player.maxHp + 10),
      atk: player.atk + 2,
      def: player.def + 1,
      xpToLevel: LEVEL_XP[player.level + 1] || 9999,
    };
  }
  return player;
}

export function useItem(player, index) {
  const item = player.inventory[index];
  if (!item || item.type !== 'consumable') return { player, used: false };
  
  const newHp = item.effect.hp 
    ? Math.min(player.maxHp, player.hp + item.effect.hp) 
    : player.hp;
  
  return {
    player: {
      ...player,
      hp: newHp,
      inventory: player.inventory.filter((_, i) => i !== index),
    },
    used: true,
    itemName: item.name,
  };
}

export function equipItem(player, index) {
  const item = player.inventory[index];
  if (!item || !['weapon', 'armour', 'accessory'].includes(item.type)) {
    return { player, equipped: false };
  }
  
  const slot = item.type;
  const oldItem = player.equipment[slot];
  
  let newAtk = player.atk;
  let newDef = player.def;
  let newMaxHp = player.maxHp;
  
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
  
  const newInventory = [...player.inventory];
  if (oldItem) {
    newInventory[index] = oldItem;
  } else {
    newInventory.splice(index, 1);
  }
  
  return {
    player: {
      ...player,
      atk: newAtk,
      def: newDef,
      maxHp: newMaxHp,
      hp: Math.min(player.hp, newMaxHp),
      inventory: newInventory,
      equipment: { ...player.equipment, [slot]: item },
    },
    equipped: true,
    itemName: item.name,
  };
}

export function unequipItem(player, slot) {
  const item = player.equipment[slot];
  if (!item || player.inventory.length >= 8) {
    return { player, unequipped: false };
  }
  
  let newAtk = player.atk;
  let newDef = player.def;
  let newMaxHp = player.maxHp;
  
  if (item.effect.atk) newAtk -= item.effect.atk;
  if (item.effect.def) newDef -= item.effect.def;
  if (item.effect.maxHp) newMaxHp -= item.effect.maxHp;
  
  return {
    player: {
      ...player,
      atk: newAtk,
      def: newDef,
      maxHp: newMaxHp,
      hp: Math.min(player.hp, newMaxHp),
      inventory: [...player.inventory, item],
      equipment: { ...player.equipment, [slot]: null },
    },
    unequipped: true,
    itemName: item.name,
  };
}

export function addXPAndGold(player, xp, gold) {
  const newXp = player.xp + xp;
  const newGold = player.gold + gold;
  let newPlayer = { ...player, xp: newXp, gold: newGold };
  
  // Check level up
  if (newXp >= LEVEL_XP[newPlayer.level] && newPlayer.level < 10) {
    newPlayer.level += 1;
    newPlayer.maxHp += 10;
    newPlayer.hp = Math.min(newPlayer.hp + 10, newPlayer.maxHp);
    newPlayer.atk += 2;
    newPlayer.def += 1;
    newPlayer.xpToLevel = LEVEL_XP[newPlayer.level] || 9999;
  }
  
  return { player: newPlayer, leveledUp: newPlayer.level > player.level };
}
