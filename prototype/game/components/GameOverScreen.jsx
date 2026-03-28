// ═══════════════════════════════════════════════════════════════
// GAME OVER SCREEN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function GameOverScreen({ player, floor, onRestart }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #1A0808 0%, #050202 70%)',
      textAlign: 'center',
      padding: 20,
    }}>
      <div style={{ 
        fontFamily: "'Cinzel', serif", 
        fontSize: 14, 
        color: '#6A2A2A', 
        letterSpacing: '0.3em', 
        marginBottom: 8 
      }}>
        YOUR JOURNEY ENDS
      </div>
      <h1 style={{
        fontFamily: "'Cinzel', serif",
        fontSize: 'clamp(36px, 8vw, 60px)',
        color: '#8B1A1A',
        textShadow: '0 0 40px #8B1A1A44, 0 4px 8px #000',
        marginBottom: 24,
        letterSpacing: '0.1em',
      }}>
        GAME OVER
      </h1>
      
      <div style={{
        background: '#0A0806',
        border: '1px solid #2C1F13',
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
            <span style={{ color: '#9A8A6A' }}>Floor Reached</span>
            <span style={{ color: '#C9A352' }}>{floor}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9A8A6A' }}>Level</span>
            <span style={{ color: '#C9A352' }}>{player.level}</span>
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
          background: '#1A0A0A',
          border: '2px solid #8B1A1A',
          borderRadius: 4,
          color: '#C9A352',
          cursor: 'pointer',
          letterSpacing: '0.15em',
          boxShadow: '0 4px 20px #8B1A1A22',
        }}
      >
        TRY AGAIN
      </button>
    </div>
  );
}
