import { useState } from "react";

const GOOGLE_USER = {
  name: "Marcus Hale",
  email: "marcus.hale@gmail.com",
  photo: null,
  uid: "gUid_8fx92",
};

const SAVES = [
  {
    slot: 1, active: true,
    story: "The Abyss of Malachar",
    hero: "Seraphine Voss",
    floor: 6, totalFloors: 10,
    act: "Act II — The Wound",
    villain: "Lord Malachar",
    player: { level: 4, hp: 74, maxHp: 110, gold: 63 },
    lastPlayed: "2 hours ago",
    playtime: "1h 24m",
    status: "in_progress",
  },
  {
    slot: 2, active: false,
    story: "The Ossuary of Vael",
    hero: "Dorin Ashveil",
    floor: 10, totalFloors: 10,
    act: "Act III — Completed",
    villain: "The Pale Architect",
    player: { level: 8, hp: 0, maxHp: 160, gold: 201 },
    lastPlayed: "3 days ago",
    playtime: "3h 07m",
    status: "completed",
  },
  {
    slot: 3, active: false,
    story: null, hero: null, floor: 0,
    status: "empty",
  },
];

const HISTORY = [
  { run: 7, story: "The Abyss of Malachar", result: "victory", floor: 10, villain: "Lord Malachar", date: "Today", time: "1h 24m" },
  { run: 6, story: "The Ossuary of Vael", result: "victory", floor: 10, villain: "The Pale Architect", date: "3 days ago", time: "3h 07m" },
  { run: 5, story: "Hollow of the Sightless God", result: "death", floor: 7, villain: "The Sightless God", date: "Last week", time: "52m" },
  { run: 4, story: "The Salted Throne", result: "death", floor: 4, villain: "Queen Morwen", date: "Last week", time: "28m" },
];

const FLOORS_DATA = [
  { n: 1, act: "Act I", label: "The Gate of Laments", visited: true, current: false },
  { n: 2, act: "Act I", label: "Hall of Whispers", visited: true, current: false },
  { n: 3, act: "Act II", label: "The Drowned Archives", visited: true, current: false },
  { n: 4, act: "Act II", label: "Crypts of the Betrayed", visited: true, current: false },
  { n: 5, act: "Act II", label: "Sanctum of Ash", visited: true, current: false },
  { n: 6, act: "Act II", label: "The Wound", visited: true, current: true },
  { n: 7, act: "Act II", label: "Chamber of Mirrors", visited: false, current: false },
  { n: 8, act: "Act III", label: "The Bleeding Throne", visited: false, current: false },
  { n: 9, act: "Act III", label: "Malachar's Memory", visited: false, current: false },
  { n: 10, act: "Act III", label: "Heart of the Abyss", visited: false, current: false },
];

// ─── tiny helpers ────────────────────────────────────────────────────────────
const S = (style) => style;
const HP = ({ val, max, color = "#C0392B" }) => (
  <div style={{ height: 7, background: "#100804", borderRadius: 1, overflow: "hidden", width: "100%" }}>
    <div style={{ height: "100%", width: `${Math.round((val / max) * 100)}%`, background: color, borderRadius: 1, transition: "width .4s" }} />
  </div>
);
const Tag = ({ label, color = "#C9A352" }) => (
  <span style={{ background: color + "22", border: `1px solid ${color}44`, color, padding: "2px 8px", borderRadius: 2, fontSize: 10, fontFamily: "'Cinzel',serif", letterSpacing: ".05em", whiteSpace: "nowrap" }}>
    {label}
  </span>
);
const Divider = () => <div style={{ height: 1, background: "linear-gradient(90deg,#2C1F13,transparent)", margin: "12px 0" }} />;

// ─── SCREEN: Login ────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [hovering, setHovering] = useState(false);
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#050302", position: "relative", overflow: "hidden" }}>
      {/* bg texture */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 50% at 50% 40%, #0F0705 0%, #050302 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.04, backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 40px,#C9A352 40px,#C9A352 41px),repeating-linear-gradient(90deg,transparent,transparent 40px,#C9A352 40px,#C9A352 41px)", pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 0, maxWidth: 400, width: "100%", padding: "0 24px" }}>
        {/* torch glyph */}
        <div style={{ fontSize: 36, marginBottom: 20, filter: "drop-shadow(0 0 18px #FF450088)" }}>🔥</div>

        {/* title */}
        <div style={{ fontFamily: "'Cinzel Decorative',serif", fontSize: 26, color: "#C9A352", textAlign: "center", lineHeight: 1.2, textShadow: "0 0 40px rgba(201,163,82,.3)", marginBottom: 6 }}>
          Descend
        </div>
        <div style={{ fontFamily: "'IM Fell English',serif", fontStyle: "italic", fontSize: 13, color: "#6B5440", textAlign: "center", marginBottom: 40 }}>
          Where the dead remember everything
        </div>

        {/* login card */}
        <div style={{ background: "linear-gradient(160deg,#0E0906,#150C07)", border: "1px solid #2C1F13", borderRadius: 3, padding: "28px 28px", width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, color: "#6B5440", letterSpacing: "3px", textAlign: "center", marginBottom: 4 }}>
            ENTER THE DUNGEON
          </div>

          {/* Google button */}
          <button
            onClick={onLogin}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
              background: hovering ? "#1A1410" : "#110D09",
              border: `1px solid ${hovering ? "#C9A352" : "#3A2A1A"}`,
              borderRadius: 2, padding: "13px 20px", color: "#D4C5A0",
              fontFamily: "'Cinzel',serif", fontSize: 12, letterSpacing: ".06em",
              transition: "all .2s", width: "100%",
              boxShadow: hovering ? "0 0 20px rgba(201,163,82,.1)" : "none"
            }}>
            {/* Google "G" icon */}
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.1 0 5.8 1.1 8 2.9l6-6C34.3 3.2 29.4 1 24 1 14.6 1 6.7 6.6 3.2 14.6l7 5.4C12 14 17.5 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.4 5.8c4.4-4 6.9-9.9 7.2-17z"/>
              <path fill="#FBBC05" d="M10.2 28.6C9.8 27.2 9.5 25.6 9.5 24s.3-3.2.7-4.6l-7-5.4C1.5 17.2.5 20.5.5 24s1 6.8 2.7 9.8l7-5.2z"/>
              <path fill="#34A853" d="M24 46.5c5.4 0 10-1.8 13.3-4.8l-7.4-5.8c-1.9 1.3-4.2 2.1-5.9 2.1-6.5 0-12-4.5-14-10.6l-7 5.2C6.7 41.4 14.6 46.5 24 46.5z"/>
            </svg>
            Sign in with Google
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1, height: 1, background: "#1C1208" }} />
            <span style={{ fontSize: 10, color: "#3A2A18", fontFamily: "'Cinzel',serif" }}>OR</span>
            <div style={{ flex: 1, height: 1, background: "#1C1208" }} />
          </div>

          {/* future providers — greyed out */}
          {[{ icon: "🐙", label: "Continue with GitHub", soon: false }, { icon: "🍎", label: "Continue with Apple", soon: true }, { icon: "✉", label: "Continue with Email", soon: true }].map(p => (
            <button key={p.label} disabled={p.soon}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, background: "transparent", border: "1px solid #1C1208", borderRadius: 2, padding: "11px 20px", color: p.soon ? "#2A1E12" : "#6B5440", fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: ".04em", transition: "all .2s", width: "100%", cursor: p.soon ? "default" : "pointer", position: "relative" }}>
              <span>{p.icon}</span> {p.label}
              {p.soon && <span style={{ position: "absolute", right: 12, fontSize: 9, color: "#3A2A1A", letterSpacing: "2px" }}>SOON</span>}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 11, color: "#2A1E12", marginTop: 20, textAlign: "center", lineHeight: 1.7 }}>
          Your progress is bound to your account.<br />Descend on any device. Lose nothing.
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: Save Select ──────────────────────────────────────────────────────
function SaveSelectScreen({ user, onPlay, onViewHistory, onLogout }) {
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  const statusColor = { in_progress: "#C9A352", completed: "#3A8A3A", empty: "#2A1E12" };
  const statusLabel = { in_progress: "In Progress", completed: "Completed", empty: "Empty Slot" };

  return (
    <div style={{ minHeight: "100vh", background: "#050302", fontFamily: "'IM Fell English',serif", color: "#D4C5A0" }}>
      {/* top bar */}
      <div style={{ background: "#080604", borderBottom: "1px solid #1C1208", padding: "12px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: "'Cinzel Decorative',serif", fontSize: 14, color: "#C9A352" }}>Descend</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onViewHistory}
            style={{ background: "transparent", border: "1px solid #2C1F13", color: "#6B5440", padding: "6px 14px", borderRadius: 2, fontSize: 10, fontFamily: "'Cinzel',serif", letterSpacing: ".05em", cursor: "pointer" }}>
            Run History
          </button>
          {/* avatar */}
          <div onClick={() => setShowProfile(!showProfile)} style={{ position: "relative", cursor: "pointer" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#3A2000,#6B4C00)", border: "1px solid #C9A352", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cinzel',serif", fontSize: 13, color: "#C9A352" }}>
              {user.name[0]}
            </div>
            {showProfile && (
              <div style={{ position: "absolute", top: 40, right: 0, background: "#0E0906", border: "1px solid #2C1F13", borderRadius: 3, padding: 14, minWidth: 200, zIndex: 10, boxShadow: "0 8px 32px rgba(0,0,0,.8)" }}>
                <div style={{ fontFamily: "'Cinzel',serif", fontSize: 12, color: "#C9A352", marginBottom: 2 }}>{user.name}</div>
                <div style={{ fontSize: 11, color: "#4A3A2A", marginBottom: 12 }}>{user.email}</div>
                <Divider />
                <div style={{ fontSize: 11, color: "#6B5440", marginBottom: 8 }}>
                  <div style={{ marginBottom: 4 }}>7 total runs</div>
                  <div style={{ marginBottom: 4 }}>2 victories</div>
                  <div>Firebase UID: <span style={{ fontFamily: "monospace", color: "#3A2A1A" }}>{user.uid}</span></div>
                </div>
                <Divider />
                <button onClick={onLogout} style={{ background: "transparent", color: "#5A2A2A", fontSize: 11, fontFamily: "'Cinzel',serif", cursor: "pointer", letterSpacing: ".04em" }}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "40px 24px" }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: "'Cinzel',serif", fontSize: 9, letterSpacing: "3px", color: "#4A3A2A", marginBottom: 8 }}>WELCOME BACK</div>
          <h1 style={{ fontFamily: "'Cinzel',serif", fontSize: 22, color: "#C9A352", fontWeight: 700 }}>{user.name}</h1>
          <div style={{ fontSize: 13, color: "#6B5440", marginTop: 4, fontStyle: "italic" }}>Choose your descent.</div>
        </div>

        {/* save slots */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {SAVES.map(save => (
            <div key={save.slot}
              onMouseEnter={() => setHoveredSlot(save.slot)}
              onMouseLeave={() => setHoveredSlot(null)}
              onClick={() => save.status !== "empty" && onPlay(save)}
              style={{
                background: hoveredSlot === save.slot && save.status !== "empty" ? "linear-gradient(155deg,#140E09,#1C1209)" : "linear-gradient(155deg,#0E0906,#140C07)",
                border: `1px solid ${hoveredSlot === save.slot && save.status !== "empty" ? "#3A2A1A" : "#2C1F13"}`,
                borderRadius: 3, padding: "18px 20px", cursor: save.status === "empty" ? "default" : "pointer",
                transition: "all .2s", position: "relative", overflow: "hidden"
              }}>

              {/* act stripe */}
              {save.status === "in_progress" && (
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "linear-gradient(180deg,#C9A352,#6B4C00)" }} />
              )}
              {save.status === "completed" && (
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "linear-gradient(180deg,#3A8A3A,#1A4A1A)" }} />
              )}

              {save.status === "empty" ? (
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 40, height: 40, border: "1px dashed #2A1E12", borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#2A1E12" }}>+</div>
                  <div>
                    <div style={{ fontFamily: "'Cinzel',serif", fontSize: 12, color: "#3A2A1A" }}>Empty Save Slot {save.slot}</div>
                    <div style={{ fontSize: 11, color: "#2A1A0E", marginTop: 2 }}>Begin a new descent</div>
                  </div>
                  <button onClick={onPlay} style={{ marginLeft: "auto", background: "transparent", border: "1px solid #2C1F13", color: "#4A3A2A", padding: "8px 18px", borderRadius: 2, fontSize: 11, fontFamily: "'Cinzel',serif", cursor: "pointer" }}>
                    New Run
                  </button>
                </div>
              ) : (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontFamily: "'Cinzel',serif", fontSize: 14, color: "#D4C5A0", fontWeight: 700 }}>{save.story}</div>
                      <div style={{ fontSize: 12, color: "#6B5440", marginTop: 2, fontStyle: "italic" }}>
                        as {save.hero} · vs {save.villain}
                      </div>
                    </div>
                    <Tag label={statusLabel[save.status]} color={statusColor[save.status]} />
                  </div>

                  {/* floor progress bar */}
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontFamily: "'Cinzel',serif", fontSize: 9, letterSpacing: "2px", color: "#4A3A2A" }}>FLOOR PROGRESS</span>
                      <span style={{ fontFamily: "'Cinzel',serif", fontSize: 9, color: "#6B5440" }}>{save.floor} / {save.totalFloors}</span>
                    </div>
                    <div style={{ display: "flex", gap: 3 }}>
                      {Array.from({ length: save.totalFloors }).map((_, i) => (
                        <div key={i} style={{ flex: 1, height: 5, borderRadius: 1, background: i < save.floor ? (i < 2 ? "#6B4C00" : i < 7 ? "#8B1A1A" : "#C9A352") : "#1A1208", transition: "background .3s" }} />
                      ))}
                    </div>
                    <div style={{ fontSize: 10, color: "#4A3A2A", marginTop: 4, fontStyle: "italic" }}>{save.act}</div>
                  </div>

                  {/* player stats row */}
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                        <span style={{ fontSize: 9, fontFamily: "'Cinzel',serif", color: "#4A3A2A", letterSpacing: "1px" }}>HP</span>
                        <span style={{ fontSize: 9, color: "#6B5440" }}>{save.player.hp}/{save.player.maxHp}</span>
                      </div>
                      <HP val={save.player.hp} max={save.player.maxHp} color={save.status === "completed" ? "#2A5A2A" : "#C0392B"} />
                    </div>
                    <div style={{ display: "flex", gap: 12 }}>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "'Cinzel',serif", fontSize: 13, color: "#C9A352" }}>Lv.{save.player.level}</div>
                        <div style={{ fontSize: 9, color: "#3A2A1A" }}>LEVEL</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "'Cinzel',serif", fontSize: 13, color: "#A89070" }}>{save.player.gold}g</div>
                        <div style={{ fontSize: 9, color: "#3A2A1A" }}>GOLD</div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 10, color: "#3A2A1A" }}>{save.lastPlayed}</div>
                      <div style={{ fontSize: 10, color: "#2A1A0E" }}>{save.playtime}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* cloud sync note */}
        <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "#080604", border: "1px solid #1C1208", borderRadius: 2 }}>
          <span style={{ fontSize: 14 }}>☁</span>
          <span style={{ fontSize: 11, color: "#3A2A1A", fontStyle: "italic" }}>
            Save data is stored in your Google account via Firebase and syncs across all devices automatically.
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: Run History ──────────────────────────────────────────────────────
function HistoryScreen({ user, onBack }) {
  return (
    <div style={{ minHeight: "100vh", background: "#050302", fontFamily: "'IM Fell English',serif", color: "#D4C5A0" }}>
      <div style={{ background: "#080604", borderBottom: "1px solid #1C1208", padding: "12px 24px", display: "flex", alignItems: "center", gap: 16 }}>
        <button onClick={onBack} style={{ background: "transparent", border: "1px solid #2C1F13", color: "#6B5440", padding: "6px 12px", borderRadius: 2, fontSize: 10, fontFamily: "'Cinzel',serif", cursor: "pointer" }}>← Back</button>
        <div style={{ fontFamily: "'Cinzel',serif", fontSize: 13, color: "#C9A352", fontWeight: 600 }}>Run History</div>
        <div style={{ fontSize: 11, color: "#3A2A1A", marginLeft: "auto" }}>{user.name}</div>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "32px 24px" }}>
        {/* stats summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 28 }}>
          {[
            { label: "Total Runs", val: "7" },
            { label: "Victories", val: "2" },
            { label: "Best Floor", val: "10" },
            { label: "Floors Cleared", val: "48" },
          ].map(s => (
            <div key={s.label} style={{ background: "#0C0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "12px 14px", textAlign: "center" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 20, color: "#C9A352", fontWeight: 700 }}>{s.val}</div>
              <div style={{ fontSize: 9, color: "#4A3A2A", fontFamily: "'Cinzel',serif", letterSpacing: "1px", marginTop: 3 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* run list */}
        <div style={{ fontFamily: "'Cinzel',serif", fontSize: 9, letterSpacing: "3px", color: "#4A3A2A", marginBottom: 12 }}>PAST DESCENTS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {HISTORY.map(h => (
            <div key={h.run} style={{ background: "linear-gradient(155deg,#0E0906,#140C07)", border: `1px solid ${h.result === "victory" ? "#1A3A1A" : "#2C1F13"}`, borderRadius: 3, padding: "14px 18px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 36, height: 36, background: h.result === "victory" ? "#0E2A0E" : "#200808", border: `1px solid ${h.result === "victory" ? "#2E6A2E" : "#4A1A1A"}`, borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                {h.result === "victory" ? "⚔" : "💀"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "'Cinzel',serif", fontSize: 12, color: "#D4C5A0", fontWeight: 600, marginBottom: 2 }}>{h.story}</div>
                <div style={{ fontSize: 11, color: "#6B5440", fontStyle: "italic" }}>vs {h.villain} · Floor {h.floor}/10</div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <Tag label={h.result === "victory" ? "Victory" : "Fallen"} color={h.result === "victory" ? "#3A8A3A" : "#8B1A1A"} />
                <div style={{ fontSize: 10, color: "#3A2A1A", marginTop: 4 }}>{h.date} · {h.time}</div>
              </div>
            </div>
          ))}
        </div>

        {/* firestore note */}
        <div style={{ marginTop: 24, background: "#080604", border: "1px solid #1A1208", borderRadius: 2, padding: "14px 16px" }}>
          <div style={{ fontFamily: "'Cinzel',serif", fontSize: 9, letterSpacing: "2px", color: "#3A2A1A", marginBottom: 8 }}>STORAGE SCHEMA — FIRESTORE</div>
          <pre style={{ fontFamily: "monospace", fontSize: 11, color: "#4A3A22", lineHeight: 1.8 }}>
{`users/{uid}/
  profile      → { name, email, photo, joinedAt }
  stats        → { totalRuns, victories, floorsCleared }

users/{uid}/saves/{slot}/
  story        → { title, villain, hero, floors[] }
  player       → { hp, maxHp, atk, def, level, xp, gold }
  inventory    → Item[]
  floorNum     → number (1–10)
  killed       → string[]
  lastPlayed   → timestamp
  playtime     → number (seconds)

users/{uid}/history/{runId}/
  story, villain, result, floorReached
  diedAt, completedAt, playtime`}
          </pre>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: Title (post-login) ───────────────────────────────────────────────
function TitleScreen({ save, onBegin, onSaveSelect }) {
  return (
    <div style={{ minHeight: "100vh", background: "#050302", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 40%,#0F0705,#050302)", pointerEvents: "none" }} />
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "0 24px" }}>
        <div style={{ fontSize: 48, marginBottom: 16, filter: "drop-shadow(0 0 24px rgba(201,163,82,.5))" }}>🏰</div>
        <div style={{ fontFamily: "'Cinzel Decorative',serif", fontSize: 32, color: "#C9A352", lineHeight: 1.1, textShadow: "0 0 60px rgba(201,163,82,.25)", marginBottom: 8 }}>
          {save.story}
        </div>
        <div style={{ fontFamily: "'IM Fell English',serif", fontStyle: "italic", fontSize: 14, color: "#6B5440", marginBottom: 8 }}>Where the dead remember everything</div>
        <div style={{ fontSize: 12, color: "#4A3A2A", marginBottom: 40 }}>
          Continuing as <span style={{ color: "#A89070" }}>{save.hero}</span> · Floor {save.floor} of 10
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={onBegin}
            style={{ background: "linear-gradient(135deg,#3A1A00,#6B3800)", border: "1px solid #C9A352", color: "#E8C06A", padding: "13px 32px", borderRadius: 2, fontFamily: "'Cinzel',serif", fontSize: 13, letterSpacing: ".08em", cursor: "pointer", boxShadow: "0 0 24px rgba(201,163,82,.15)" }}>
            ⚔ Continue Descent
          </button>
          <button onClick={onSaveSelect}
            style={{ background: "transparent", border: "1px solid #2C1F13", color: "#6B5440", padding: "13px 24px", borderRadius: 2, fontFamily: "'Cinzel',serif", fontSize: 11, letterSpacing: ".06em", cursor: "pointer" }}>
            ☁ My Saves
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: Floor View (abbreviated) ─────────────────────────────────────────
function FloorView({ save, onSaveSelect }) {
  return (
    <div style={{ minHeight: "100vh", background: "#050302", fontFamily: "'IM Fell English',serif", color: "#D4C5A0", display: "flex", flexDirection: "column" }}>
      {/* HUD */}
      <div style={{ background: "#080604", borderBottom: "1px solid #1C1208", padding: "10px 18px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div style={{ fontFamily: "'Cinzel',serif", fontSize: 11, color: "#C9A352", fontWeight: 700 }}>Seraphine Voss</div>
        <div style={{ flex: 1, maxWidth: 120 }}>
          <HP val={74} max={110} />
          <div style={{ fontSize: 9, color: "#4A3A2A", marginTop: 2, fontFamily: "'Cinzel',serif" }}>74 / 110 HP</div>
        </div>
        <div style={{ display: "flex", gap: 12, fontSize: 11, color: "#6B5440" }}>
          <span>⚔ 23</span><span>🛡 11</span><span>★ Lv4</span><span style={{ color: "#A89070" }}>◈ 63g</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button onClick={onSaveSelect} style={{ background: "transparent", border: "1px solid #1C1208", color: "#3A2A1A", padding: "5px 10px", borderRadius: 2, fontSize: 9, fontFamily: "'Cinzel',serif", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
            ☁ <span style={{ color: "#2A8A2A", fontSize: 8 }}>●</span> Saved
          </button>
        </div>
      </div>

      {/* floor map strip */}
      <div style={{ background: "#060402", borderBottom: "1px solid #1C1208", padding: "8px 18px", display: "flex", gap: 4, alignItems: "center" }}>
        <span style={{ fontSize: 9, fontFamily: "'Cinzel',serif", color: "#3A2A1A", letterSpacing: "2px", marginRight: 8 }}>DEPTH</span>
        {FLOORS_DATA.map(f => (
          <div key={f.n} title={f.label} style={{ flex: 1, height: 8, borderRadius: 1, background: f.current ? "#C9A352" : f.visited ? "#4A2A0A" : "#1A1208", boxShadow: f.current ? "0 0 8px rgba(201,163,82,.8)" : "none", transition: "all .3s" }} />
        ))}
        <span style={{ fontSize: 9, color: "#4A3A2A", fontFamily: "'Cinzel',serif", marginLeft: 8 }}>6/10</span>
      </div>

      {/* content area */}
      <div style={{ flex: 1, padding: "24px 20px", maxWidth: 760, margin: "0 auto", width: "100%" }}>
        <div style={{ fontFamily: "'Cinzel',serif", fontSize: 9, letterSpacing: "3px", color: "#4A3A2A", marginBottom: 6 }}>ACT II — FLOOR 6</div>
        <div style={{ fontFamily: "'Cinzel',serif", fontSize: 18, color: "#C9A352", marginBottom: 14 }}>The Wound</div>
        <div style={{ fontSize: 13, color: "#9A8A6A", lineHeight: 1.9, fontStyle: "italic", marginBottom: 24, borderLeft: "2px solid #2C1F13", paddingLeft: 14 }}>
          The walls here weep something that is not water. Scorch marks trace the silhouette of a man who burned standing. A single torch refuses to go out, casting shadows that move against the flame.
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "ENEMIES", color: "#8B1A1A", items: ["Shade Warden", "Marrow Wraith"] },
            { label: "ALLIES", color: "#2270A0", items: ["Sister Ymara", "The Cartographer"] },
          ].map(g => (
            <div key={g.label} style={{ background: "#0C0806", border: `1px solid ${g.color}33`, borderRadius: 3, padding: "12px 14px" }}>
              <div style={{ fontSize: 9, fontFamily: "'Cinzel',serif", color: g.color, letterSpacing: "2px", marginBottom: 8 }}>{g.label}</div>
              {g.items.map(i => <div key={i} style={{ fontSize: 12, color: "#9A8A6A", padding: "4px 0", borderBottom: "1px solid #150F09" }}>{i}</div>)}
            </div>
          ))}
        </div>

        {/* autosave badge */}
        <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "#2A4A2A" }}>
          <span style={{ color: "#2A8A2A", fontSize: 9 }}>●</span>
          Progress saved to your Google account
        </div>
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("login"); // login | saves | title | history | floor
  const [user, setUser] = useState(null);
  const [activeSave, setActiveSave] = useState(null);

  const handleLogin = () => { setUser(GOOGLE_USER); setScreen("saves"); };
  const handlePlay = (save) => { setActiveSave(save || SAVES[0]); setScreen("title"); };
  const handleBegin = () => setScreen("floor");

  return (
    <div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Cinzel+Decorative:wght@400;700&family=IM+Fell+English:ital@0;1&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        button { cursor: pointer; border: none; outline: none; font-family: inherit; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #2C1F13; }
      `}</style>

      {/* nav pills */}
      <div style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6, zIndex: 100, background: "rgba(5,3,2,.92)", border: "1px solid #2C1F13", borderRadius: 3, padding: "8px 12px", backdropFilter: "blur(8px)" }}>
        {[
          { id: "login", label: "① Login" },
          { id: "saves", label: "② My Saves" },
          { id: "history", label: "③ History" },
          { id: "title", label: "④ Title" },
          { id: "floor", label: "⑤ Floor" },
        ].map(s => (
          <button key={s.id} onClick={() => { if (s.id !== "login") setUser(GOOGLE_USER); if (s.id === "title" || s.id === "floor") setActiveSave(SAVES[0]); setScreen(s.id); }}
            style={{ background: screen === s.id ? "#1E1209" : "transparent", border: `1px solid ${screen === s.id ? "#C9A352" : "#2C1F13"}`, color: screen === s.id ? "#C9A352" : "#4A3A2A", padding: "5px 12px", borderRadius: 2, fontSize: 10, fontFamily: "'Cinzel',serif", letterSpacing: ".04em", transition: "all .15s" }}>
            {s.label}
          </button>
        ))}
      </div>

      {screen === "login" && <LoginScreen onLogin={handleLogin} />}
      {screen === "saves" && <SaveSelectScreen user={user || GOOGLE_USER} onPlay={handlePlay} onViewHistory={() => setScreen("history")} onLogout={() => setScreen("login")} />}
      {screen === "history" && <HistoryScreen user={user || GOOGLE_USER} onBack={() => setScreen("saves")} />}
      {screen === "title" && <TitleScreen save={activeSave || SAVES[0]} onBegin={handleBegin} onSaveSelect={() => setScreen("saves")} />}
      {screen === "floor" && <FloorView save={activeSave || SAVES[0]} onSaveSelect={() => setScreen("saves")} />}
    </div>
  );
}
