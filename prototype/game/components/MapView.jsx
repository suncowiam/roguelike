// ═══════════════════════════════════════════════════════════════
// MAP VIEW COMPONENT
// ═══════════════════════════════════════════════════════════════

import { useEffect, useRef } from 'react';
import { TILE_SIZE, TILE_CHARS, TILE_COLORS, COLORS, TILE } from '../constants.js';

export default function MapView({ map, onMove, onInteract }) {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const scale = 1;
    
    canvas.width = map.tiles[0].length * TILE_SIZE * scale;
    canvas.height = map.tiles.length * TILE_SIZE * scale;
    
    ctx.fillStyle = COLORS.fog;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let y = 0; y < map.tiles.length; y++) {
      for (let x = 0; x < map.tiles[y].length; x++) {
        if (!map.explored[y][x]) continue;
        
        const tile = map.tiles[y][x];
        
        // Draw tile background
        ctx.fillStyle = TILE_COLORS[tile];
        ctx.fillRect(x * TILE_SIZE * scale, y * TILE_SIZE * scale, TILE_SIZE * scale, TILE_SIZE * scale);
        
        // Draw tile content
        ctx.fillStyle = tile === TILE.WALL ? '#0A0806' : '#5A4A30';
        ctx.font = `${12 * scale}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          TILE_CHARS[tile],
          (x + 0.5) * TILE_SIZE * scale,
          (y + 0.5) * TILE_SIZE * scale
        );
      }
    }
    
    // Draw room entities
    map.rooms.forEach(room => {
      if (!map.explored[room.centerY] || !map.explored[room.centerY][room.centerX]) return;
      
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
