// ═══════════════════════════════════════════════════════════════
// NPC VIEW COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function NPCView({ npc, onClose, onGiveItem }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.85)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
    }}>
      <div style={{
        background: 'linear-gradient(180deg, #1A1208 0%, #0A0806 100%)',
        border: '2px solid #C9A352',
        borderRadius: 8,
        padding: 24,
        maxWidth: 500,
        width: '90%',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>♦</div>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 20,
          color: '#C9A352',
          marginBottom: 8,
        }}>
          {npc.name}
        </div>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: 12,
          color: '#6A5A40',
          marginBottom: 20,
          letterSpacing: '0.1em',
        }}>
          {npc.title}
        </div>
        
        <div style={{
          background: '#050302',
          border: '1px solid #2C1F13',
          borderRadius: 4,
          padding: 16,
          marginBottom: 20,
        }}>
          <div style={{
            color: '#9A8A6A',
            fontSize: 14,
            lineHeight: 1.8,
            fontStyle: 'italic',
          }}>
            "{npc.dialogue}"
          </div>
        </div>
        
        <div style={{
          background: '#0A0806',
          border: '1px solid #2C1F13',
          borderRadius: 4,
          padding: 12,
          marginBottom: 20,
        }}>
          {npc.offer && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: '#6A5A40', marginBottom: 4 }}>OFFERS:</div>
              <div style={{ color: '#C9A352', fontSize: 14 }}>{npc.offer}</div>
            </div>
          )}
          {npc.price && (
            <div>
              <div style={{ fontSize: 12, color: '#6A5A40', marginBottom: 4 }}>PRICE:</div>
              <div style={{ color: '#C9A352', fontSize: 14 }}>{npc.price}g</div>
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {npc.offer && (
            <button
              onClick={() => onGiveItem(npc)}
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 12,
                padding: '10px 24px',
                background: 'linear-gradient(180deg, #1A3A1A 0%, #0A1A0A 100%)',
                border: '2px solid #3A8A3A',
                borderRadius: 4,
                color: '#9A8A6A',
                cursor: 'pointer',
              }}
            >
              {npc.price ? `BUY (${npc.price}g)` : 'RECEIVE'}
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 12,
              padding: '10px 24px',
              background: 'transparent',
              border: '2px solid #4A3A2A',
              borderRadius: 4,
              color: '#6A5A40',
              cursor: 'pointer',
            }}
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
