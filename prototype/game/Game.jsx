// ═══════════════════════════════════════════════════════════════
// MAIN GAME COMPONENT
// ═══════════════════════════════════════════════════════════════

import { useState, useCallback } from 'react';
import TitleScreen from './components/TitleScreen.jsx';
import FloorEvent from './components/FloorEvent.jsx';
import MapView from './components/MapView.jsx';
import PlayerHUD from './components/PlayerHUD.jsx';
import CombatView from './components/CombatView.jsx';
import NPCView from './components/NPCView.jsx';
import InventoryView from './components/InventoryView.jsx';
import GameOverScreen from './components/GameOverScreen.jsx';
import VictoryScreen from './components/VictoryScreen.jsx';
import { generateMap } from './mapGenerator.js';
import { createPlayer, addXPAndGold } from './player.js';
import { processPlayerAttack, processEnemyAttack } from './combat.js';
import { ITEMS, NPCS } from './constants.js';

export default function Game() {
  const [screen, setScreen] = useState('title');
  const [player, setPlayer] = useState(createPlayer());
  const [floor, setFloor] = useState(1);
  const [gameMap, setGameMap] = useState(null);
  const [combat, setCombat] = useState(null);
  const [showInventory, setShowInventory] = useState(false);
  const [npc, setNpc] = useState(null);
  const [logs, setLogs] = useState([]);

  const startGame = useCallback(() => {
    setPlayer(createPlayer());
    setFloor(1);
    setScreen('floor');
  }, []);

  const descendFloor = useCallback(() => {
    const newMap = generateMap(floor, player);
    setGameMap(newMap);
    setCombat(null);
    setShowInventory(false);
    setNpc(null);
    setLogs([]);
    setScreen('game');
  }, [floor, player]);

  const handleMove = useCallback((dx, dy) => {
    if (screen !== 'game' || combat || showInventory || npc) return;
    
    setGameMap(prev => {
      const newX = prev.heroX + dx;
      const newY = prev.heroY + dy;
      
      if (newY < 0 || newY >= prev.tiles.length || newX < 0 || newX >= prev.tiles[0].length) return prev;
      if (prev.tiles[newY][newX] !== 0) return prev;
      
      const newExplored = prev.explored.map(row => [...row]);
      for (let r = Math.max(0, newY - 3); r <= Math.min(prev.tiles.length - 1, newY + 3); r++) {
        for (let c = Math.max(0, newX - 3); c <= Math.min(prev.tiles[0].length - 1, newX + 3); c++) {
          newExplored[r][c] = true;
        }
      }
      
      const newRooms = prev.rooms.map(room => ({ ...room }));
      newRooms.forEach(room => {
        if (Math.abs(newX - room.centerX) <= 1 && Math.abs(newY - room.centerY) <= 1) {
          const entityIndex = room.entities.findIndex(e => e.type === 'monster' || e.type === 'boss');
          if (entityIndex !== -1) {
            setCombat({
              enemy: { ...room.entities[entityIndex] },
              room,
              entityIndex,
              phase: 'active',
              log: [],
            });
            return;
          }
        }
      });
      
      return {
        ...prev,
        heroX: newX,
        heroY: newY,
        explored: newExplored,
      };
    });
  }, [screen, combat, showInventory, npc]);

  const handleInteract = useCallback((type) => {
    if (screen !== 'game') return;
    
    if (type === 'inventory' || (!type && !combat && !showInventory && !npc)) {
      if (type === 'inventory' || (!type && (player.inventory.length > 0 || Object.values(player.equipment).some(e => e)))) {
        if (type === 'inventory') {
          setShowInventory(true);
        } else {
          setShowInventory(true);
        }
      }
      return;
    }
    
    if (!combat && !showInventory && !npc) {
      gameMap?.rooms.forEach(room => {
        if (Math.abs(gameMap.heroX - room.centerX) <= 1 && Math.abs(gameMap.heroY - room.centerY) <= 1) {
          const itemEntity = room.entities.find(e => e.type === 'item');
          if (itemEntity && player.inventory.length < 8) {
            const item = { ...itemEntity.item };
            setPlayer(prev => ({ ...prev, inventory: [...prev.inventory, item] }));
            room.entities = room.entities.filter(e => e !== itemEntity);
            setLogs(prev => [...prev, { type: 'item', text: `Picked up ${item.name}!` }]);
          }
          
          const npcEntity = room.entities.find(e => e.type === 'npc');
          if (npcEntity) {
            setNpc(npcEntity.npc);
          }
        }
      });
    }
  }, [screen, combat, showInventory, npc, gameMap, player]);

  const handleAttack = useCallback(() => {
    if (!combat || combat.phase !== 'active') return;
    
    const result = processPlayerAttack(player, combat.enemy);
    
    if (result.enemyDefeated) {
      const { player: updatedPlayer, leveledUp } = addXPAndGold(player, combat.enemy.xp, combat.enemy.gold);
      setPlayer(updatedPlayer);
      
      setLogs(prev => [...prev, ...result.logs]);
      
      const newRooms = gameMap.rooms.map(room => {
        if (room === combat.room) {
          return { ...room, entities: room.entities.filter((_, i) => i !== combat.entityIndex) };
        }
        return room;
      });
      
      if (combat.enemy.type === 'boss') {
        setTimeout(() => setScreen('victory'), 1000);
      }
      
      setCombat(null);
      setGameMap(prev => ({ ...prev, rooms: newRooms }));
    } else {
      const enemyResult = processEnemyAttack(result.enemy, combat.enemy);
      
      if (enemyResult.playerDefeated) {
        setPlayer(enemyResult.player);
        setLogs(prev => [...prev, ...result.logs, ...enemyResult.logs]);
        setTimeout(() => setScreen('gameover'), 1000);
        setCombat(null);
      } else {
        setPlayer(enemyResult.player);
        setCombat({
          ...combat,
          enemy: result.enemy,
          log: [...combat.log, ...result.logs],
        });
      }
    }
  }, [combat, player, gameMap]);

  const handleFlee = useCallback(() => {
    if (!combat) return;
    
    const fleeChance = 0.6;
    if (Math.random() < fleeChance) {
      setCombat(null);
      setLogs(prev => [...prev, { type: 'info', text: 'You fled from battle!' }]);
    } else {
      const result = processEnemyAttack(player, combat.enemy);
      
      if (result.playerDefeated) {
        setPlayer(result.player);
        setLogs(prev => [...prev, { type: 'damage', text: `${combat.enemy.name} deals ${result.logs[0].text}` }]);
        setTimeout(() => setScreen('gameover'), 1000);
        setCombat(null);
      } else {
        setPlayer(result.player);
        setCombat({
          ...combat,
          log: [...combat.log, { type: 'damage', text: `${combat.enemy.name} deals damage while you flee!` }],
        });
      }
    }
  }, [combat, player]);

  const handleGiveItem = useCallback((npcData) => {
    if (!npcData.offer || (npcData.price && player.gold < npcData.price)) return;
    
    const newPlayer = npcData.price
      ? { ...player, gold: player.gold - npcData.price, inventory: [...player.inventory, npcData.givenItem] }
      : { ...player, inventory: [...player.inventory, npcData.givenItem] };
    
    if (newPlayer.inventory.length <= 8) {
      setPlayer(newPlayer);
      setLogs(prev => [...prev, { type: 'item', text: `Received ${npcData.givenItem.name}!` }]);
      setNpc(null);
    }
  }, [npc, player]);

  const handleUseItem = useCallback((index) => {
    const item = player.inventory[index];
    if (!item || item.type !== 'consumable') return;
    
    const newHp = Math.min(player.maxHp, player.hp + (item.effect.hp || 0));
    setPlayer(prev => ({
      ...prev,
      hp: newHp,
      inventory: prev.inventory.filter((_, i) => i !== index),
    }));
    setLogs(prev => [...prev, { type: 'heal', text: `Used ${item.name}! +${item.effect.hp} HP` }]);
  }, [player]);

  const handleEquipItem = useCallback((index) => {
    const item = player.inventory[index];
    if (!item || !['weapon', 'armour', 'accessory'].includes(item.type)) return;
    
    const slot = item.type;
    const oldItem = player.equipment[slot];
    
    let newAtk = player.atk;
    let newDef = player.def;
    let newMaxHp = player.maxHp;
    
    if (oldItem) {
      if (oldItem.effect.atk) newAtk -= oldItem.effect.atk;
      if (oldItem.effect.def) newDef -= oldItem.effect.def;
      if (oldItem.effect.maxHp) newMaxHp -= oldItem.effect.maxHp;
    }
    
    if (item.effect.atk) newAtk += item.effect.atk;
    if (item.effect.def) newDef += item.effect.def;
    if (item.effect.maxHp) newMaxHp += item.effect.maxHp;
    
    const newInventory = [...player.inventory];
    if (oldItem) {
      newInventory[index] = oldItem;
    } else {
      newInventory.splice(index, 1);
    }
    
    setPlayer({
      ...player,
      atk: newAtk,
      def: newDef,
      maxHp: newMaxHp,
      inventory: newInventory,
      equipment: { ...player.equipment, [slot]: item },
    });
    
    setLogs(prev => [...prev, { type: 'equip', text: `Equipped ${item.name}!` }]);
  }, [player]);

  const handleUnequipItem = useCallback((slot) => {
    const item = player.equipment[slot];
    if (!item || player.inventory.length >= 8) return;
    
    let newAtk = player.atk;
    let newDef = player.def;
    let newMaxHp = player.maxHp;
    
    if (item.effect.atk) newAtk -= item.effect.atk;
    if (item.effect.def) newDef -= item.effect.def;
    if (item.effect.maxHp) newMaxHp -= item.effect.maxHp;
    
    setPlayer({
      ...player,
      atk: newAtk,
      def: newDef,
      maxHp: newMaxHp,
      inventory: [...player.inventory, item],
      equipment: { ...player.equipment, [slot]: null },
    });
    
    setLogs(prev => [...prev, { type: 'unequip', text: `Unequipped ${item.name}!` }]);
  }, [player]);

  const handleCloseInventory = useCallback(() => {
    setShowInventory(false);
  }, []);

  const handleCloseNPC = useCallback(() => {
    setNpc(null);
  }, []);

  const proceedToNextFloor = useCallback(() => {
    if (floor >= 10) return;
    setFloor(prev => prev + 1);
    setScreen('floor');
  }, [floor]);

  const monstersRemaining = gameMap?.rooms.reduce((sum, room) => {
    return sum + room.entities.filter(e => e.type === 'monster' || e.type === 'boss').length;
  }, 0) || 0;

  if (screen === 'title') {
    return <TitleScreen onStart={startGame} />;
  }

  if (screen === 'floor') {
    return <FloorEvent floor={floor} onDescend={descendFloor} />;
  }

  if (screen === 'gameover') {
    return <GameOverScreen player={player} floor={floor} onRestart={startGame} />;
  }

  if (screen === 'victory') {
    return <VictoryScreen player={player} onRestart={startGame} />;
  }

  if (screen === 'game') {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#050302', 
        display: 'flex', 
        flexDirection: 'column' 
      }}>
        <PlayerHUD player={player} floor={floor} monstersRemaining={monstersRemaining} />
        
        <div style={{ flex: 1, display: 'flex', gap: 20, padding: 20 }}>
          <div style={{ flex: 1 }}>
            <MapView 
              map={gameMap} 
              onMove={handleMove} 
              onInteract={handleInteract}
            />
          </div>
          
          <div style={{ 
            width: 280, 
            background: '#0A0806', 
            border: '1px solid #2C1F13', 
            borderRadius: 4, 
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            maxHeight: 500,
            overflowY: 'auto',
          }}>
            <div style={{ 
              color: '#6A5A40', 
              fontSize: 11, 
              letterSpacing: '0.1em',
              borderBottom: '1px solid #2C1F13',
              paddingBottom: 8,
            }}>
              EVENT LOG
            </div>
            {logs.length === 0 ? (
              <div style={{ color: '#3A2A1A', fontSize: 11, fontStyle: 'italic' }}>
                Move to explore...
              </div>
            ) : (
              logs.slice(-20).map((log, i) => (
                <div key={i} style={{
                  fontSize: 11,
                  color: log.type === 'damage' ? '#8B1A1A' : 
                         log.type === 'victory' ? '#3A8A3A' : 
                         log.type === 'heal' ? '#4A8A4A' : '#9A8A6A',
                  padding: '4px 0',
                  borderBottom: '1px solid #150F09',
                }}>
                  {log.text}
                </div>
              ))
            )}
            
            {monstersRemaining === 0 && gameMap && (
              <button
                onClick={proceedToNextFloor}
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: 11,
                  padding: '10px 16px',
                  background: 'linear-gradient(180deg, #2A1F14 0%, #1A1208 100%)',
                  border: '2px solid #C9A352',
                  borderRadius: 4,
                  color: '#C9A352',
                  cursor: 'pointer',
                  marginTop: 8,
                }}
              >
                {floor === 10 ? 'END GAME' : 'NEXT FLOOR →'}
              </button>
            )}
          </div>
        </div>

        {combat && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
          }}>
            <CombatView
              enemy={combat.enemy}
              player={player}
              combatLog={combat.log}
              onAttack={handleAttack}
              onFlee={handleFlee}
              combatPhase={combat.phase}
            />
          </div>
        )}

        {showInventory && (
          <InventoryView
            player={player}
            onClose={handleCloseInventory}
            onUseItem={handleUseItem}
            onEquipItem={handleEquipItem}
            onUnequipItem={handleUnequipItem}
          />
        )}

        {npc && (
          <NPCView
            npc={npc}
            onClose={handleCloseNPC}
            onGiveItem={handleGiveItem}
          />
        )}
      </div>
    );
  }

  return null;
}
