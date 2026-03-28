// ═══════════════════════════════════════════════════════════════
// COMBAT VIEW COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function CombatView({ enemy, player, combatLog, onAttack, onFlee, combatPhase }) {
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
