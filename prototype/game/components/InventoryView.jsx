// ═══════════════════════════════════════════════════════════════
// INVENTORY VIEW COMPONENT
// ═══════════════════════════════════════════════════════════════

export default function InventoryView({ player, onClose, onUseItem, onEquipItem, onUnequipItem }) {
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
        maxWidth: 600,
        width: '90%',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          paddingBottom: 12,
          borderBottom: '1px solid #2C1F13',
        }}>
          <h2 style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 18,
            color: '#C9A352',
            margin: 0,
          }}>
            INVENTORY
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#6A5A40',
              fontSize: 18,
              cursor: 'pointer',
              padding: 4,
            }}
          >
            ✕
          </button>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <div style={{ fontSize: 12, color: '#6A5A40', marginBottom: 8, letterSpacing: '0.1em' }}>
              EQUIPMENT
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {['weapon', 'armour', 'accessory'].map(slot => {
                const item = player.equipment[slot];
                return (
                  <div
                    key={slot}
                    style={{
                      background: '#0A0806',
                      border: `1px solid ${item ? '#C9A352' : '#2C1F13'}`,
                      borderRadius: 4,
                      padding: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, color: '#6A5A40', textTransform: 'uppercase' }}>{slot}</div>
                      {item ? (
                        <div>
                          <div style={{ color: '#C9A352', fontSize: 13 }}>{item.name}</div>
                          <div style={{ fontSize: 11, color: '#3A8A3A' }}>
                            {item.effect.atk && `+${item.effect.atk} ATK `}
                            {item.effect.def && `+${item.effect.def} DEF `}
                            {item.effect.maxHp && `+${item.effect.maxHp} HP `}
                          </div>
                        </div>
                      ) : (
                        <div style={{ color: '#3A2A1A', fontSize: 12 }}>Empty</div>
                      )}
                    </div>
                    {item && (
                      <button
                        onClick={() => onUnequipItem(slot)}
                        style={{
                          fontSize: 10,
                          padding: '4px 8px',
                          background: 'transparent',
                          border: '1px solid #4A3A2A',
                          borderRadius: 2,
                          color: '#6A5A40',
                          cursor: 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          
          <div>
            <div style={{ fontSize: 12, color: '#6A5A40', marginBottom: 8, letterSpacing: '0.1em' }}>
              INVENTORY ({player.inventory.length}/8)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {player.inventory.length === 0 ? (
                <div style={{ color: '#3A2A1A', fontSize: 12, padding: 20, textAlign: 'center' }}>
                  Empty
                </div>
              ) : (
                player.inventory.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      background: '#0A0806',
                      border: '1px solid #2C1F13',
                      borderRadius: 4,
                      padding: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ color: '#C9A352', fontSize: 12 }}>
                        {item.type === 'consumable' ? '◆ ' : '◇ '}{item.name}
                      </div>
                      <div style={{ fontSize: 10, color: '#3A8A3A' }}>
                        {item.type === 'consumable' && item.effect.hp && `+${item.effect.hp} HP `}
                        {item.effect.atk && `+${item.effect.atk} ATK `}
                        {item.effect.def && `+${item.effect.def} DEF `}
                        {item.effect.maxHp && `+${item.effect.maxHp} HP `}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {item.type === 'consumable' && (
                        <button
                          onClick={() => onUseItem(index)}
                          style={{
                            fontSize: 9,
                            padding: '4px 8px',
                            background: 'transparent',
                            border: '1px solid #3A8A3A',
                            borderRadius: 2,
                            color: '#3A8A3A',
                            cursor: 'pointer',
                          }}
                        >
                          Use
                        </button>
                      )}
                      {['weapon', 'armour', 'accessory'].includes(item.type) && (
                        <button
                          onClick={() => onEquipItem(index)}
                          style={{
                            fontSize: 9,
                            padding: '4px 8px',
                            background: 'transparent',
                            border: '1px solid #C9A352',
                            borderRadius: 2,
                            color: '#C9A352',
                            cursor: 'pointer',
                          }}
                        >
                          Equip
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        
        <div style={{
          marginTop: 20,
          paddingTop: 12,
          borderTop: '1px solid #2C1F13',
          display: 'flex',
          justifyContent: 'center',
        }}>
          <button
            onClick={onClose}
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: 12,
              padding: '8px 24px',
              background: 'transparent',
              border: '2px solid #4A3A2A',
              borderRadius: 4,
              color: '#6A5A40',
              cursor: 'pointer',
            }}
          >
            CLOSE [I]
          </button>
        </div>
      </div>
    </div>
  );
}
