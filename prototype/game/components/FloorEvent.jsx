// ═══════════════════════════════════════════════════════════════
// FLOOR EVENT COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function FloorEvent({ floor, onDescend }) {
  const getFloorInfo = (floor) => {
    const floors = {
      1: { name: 'Entry Hall', desc: 'The first floor. A cold draft seeps from below.' },
      2: { name: 'Crypt', desc: 'Ancient stone coffins line the walls.' },
      3: { name: 'Underground Lake', desc: 'Still waters reflect flickering torchlight.' },
      4: { name: 'Abandoned Workshop', desc: 'Rusted tools and half-finished contraptions.' },
      5: { name: 'Prison Block', desc: 'Chains rattle in the darkness.' },
      6: { name: 'Collapsed Mine', desc: 'Precious ores glitter in the walls.' },
      7: { name: 'Temple Ruins', desc: 'Broken statues watch your every step.' },
      8: { name: 'Demon Prison', desc: 'The air grows thick with malevolence.' },
      9: { name: 'Inner Sanctum', desc: 'You sense the villain nearby.' },
      10: { name: 'Throne Room', desc: 'The final confrontation awaits.' },
    };
    return floors[floor] || { name: 'Unknown', desc: '' };
  };

  const info = getFloorInfo(floor);
  const isBossFloor = floor === 10;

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
        fontSize: 12,
        color: '#6A5A40',
        letterSpacing: '0.3em',
        marginBottom: 8,
      }}>
        FLOOR {floor}
      </div>
      <h1 style={{
        fontFamily: "'Cinzel', serif",
        fontSize: 'clamp(28px, 6vw, 40px)',
        color: isBossFloor ? '#8B1A1A' : '#C9A352',
        textShadow: `0 0 40px ${isBossFloor ? '#8B1A1A44' : '#C9A35244'}, 0 4px 8px #000`,
        marginBottom: 8,
        letterSpacing: '0.1em',
      }}>
        {info.name}
      </h1>
      <p style={{
        fontSize: 14,
        color: '#6A5A40',
        fontStyle: 'italic',
        marginBottom: 32,
      }}>
        {info.desc}
      </p>

      {isBossFloor && (
        <div style={{
          background: '#1A0808',
          border: '1px solid #8B1A1A',
          borderRadius: 4,
          padding: 16,
          maxWidth: 400,
          marginBottom: 32,
        }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>★</div>
          <div style={{ color: '#8B1A1A', fontFamily: "'Cinzel', serif", marginBottom: 4 }}>
            WARNING
          </div>
          <div style={{ color: '#9A8A6A', fontSize: 12, lineHeight: 1.6 }}>
            The villain awaits. This is your final challenge.
            Are you prepared?
          </div>
        </div>
      )}

      <button
        onClick={onDescend}
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 14,
          padding: '14px 40px',
          background: isBossFloor
            ? 'linear-gradient(180deg, #3A1A1A 0%, #2A0A0A 100%)'
            : 'linear-gradient(180deg, #2A1F14 0%, #1A1208 100%)',
          border: `2px solid ${isBossFloor ? '#8B1A1A' : '#C9A352'}`,
          borderRadius: 4,
          color: '#C9A352',
          cursor: 'pointer',
          letterSpacing: '0.15em',
          boxShadow: `0 4px 20px ${isBossFloor ? '#8B1A1A22' : '#C9A35222'}`,
          transition: 'all 0.2s',
        }}
        onMouseOver={(e) => {
          e.target.style.transform = 'scale(1.02)';
          e.target.style.boxShadow = `0 6px 30px ${isBossFloor ? '#8B1A1A44' : '#C9A35244'}`;
        }}
        onMouseOut={(e) => {
          e.target.style.transform = 'scale(1)';
          e.target.style.boxShadow = `0 4px 20px ${isBossFloor ? '#8B1A1A22' : '#C9A35222'}`;
        }}
      >
        {isBossFloor ? 'FACE YOUR FATE' : 'BEGIN DESCENT'}
      </button>
    </div>
  );
}
