// ═══════════════════════════════════════════════════════════════
// PLAYER HUD COMPONENT
// ═══════════════════════════════════════════════════════════════

import { LEVEL_XP } from '../constants.js';

export default function PlayerHUD({ player, floor, monstersRemaining }) {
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
