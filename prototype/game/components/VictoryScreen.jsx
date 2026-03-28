// ═══════════════════════════════════════════════════════════════
// VICTORY SCREEN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function VictoryScreen({ player, onRestart }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #1A1808 0%, #050402 70%)',
      textAlign: 'center',
      padding: 20,
    }}>
      <div style={{ 
        fontFamily: "'Cinzel', serif", 
        fontSize: 14, 
        color: '#C9A352', 
        letterSpacing: '0.3em', 
        marginBottom: 8 
      }}>
        THE DESCENT IS COMPLETE
      </div>
      <h1 style={{
        fontFamily: "'Cinzel', serif",
        fontSize: 'clamp(36px, 8vw, 60px)',
        color: '#C9A352',
        textShadow: '0 0 40px #C9A35244, 0 4px 8px #000',
        marginBottom: 24,
        letterSpacing: '0.1em',
      }}>
        VICTORY
      </h1>
      
      <p style={{ 
        fontSize: 16, 
        color: '#9A8A6A', 
        maxWidth: 500, 
        lineHeight: 1.8, 
        marginBottom: 32, 
        fontStyle: 'italic' 
      }}>
        Against all odds, you descended through the depths and defeated the 
        villain. The world is saved, but at what cost? Only time will tell.
      </p>
      
      <div style={{
        background: '#0A0806',
        border: '1px solid #C9A352',
        borderRadius: 4,
        padding: 24,
        maxWidth: 400,
        marginBottom: 32,
      }}>
        <div style={{ color: '#6A5A40', fontSize: 12, marginBottom: 16 }}>
          FINAL STATS
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9A8A6A' }}>Final Floor</span>
            <span style={{ color: '#C9A352' }}>10 - Throne Room</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9A8A6A' }}>Level</span>
            <span style={{ color: '#C9A352' }}>{player.level}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9A8A6A' }}>Health</span>
            <span style={{ color: '#C9A352' }}>{player.hp}/{player.maxHp}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9A8A6A' }}>Attack</span>
            <span style={{ color: '#C9A352' }}>{player.atk}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9A8A6A' }}>Defense</span>
            <span style={{ color: '#C9A352' }}>{player.def}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9A8A6A' }}>Gold Collected</span>
            <span style={{ color: '#C9A352' }}>{player.gold}g</span>
          </div>
        </div>
      </div>
      
      <button
        onClick={onRestart}
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 14,
          padding: '14px 40px',
          background: '#1A1408',
          border: '2px solid #C9A352',
          borderRadius: 4,
          color: '#C9A352',
          cursor: 'pointer',
          letterSpacing: '0.15em',
          boxShadow: '0 4px 20px #C9A35222',
        }}
      >
        DESCEND AGAIN
      </button>
    </div>
  );
}
