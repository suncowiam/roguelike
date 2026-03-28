// ═══════════════════════════════════════════════════════════════
// TITLE SCREEN COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function TitleScreen({ onStart }) {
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
      <div style={{ 
        fontFamily: "'Cinzel', serif", 
        fontSize: 14, 
        color: '#6A5A40', 
        letterSpacing: '0.3em', 
        marginBottom: 8 
      }}>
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
      <p style={{ 
        fontSize: 18, 
        color: '#9A8A6A', 
        maxWidth: 500, 
        lineHeight: 1.8, 
        marginBottom: 40, 
        fontStyle: 'italic' 
      }}>
        Ten floors lie between you and the villain that destroyed your world.
        Each floor is procedurally generated. Each story is unique.
        Will you survive the descent?
      </p>
      <button
        id="start-btn"
        onClick={onStart}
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
