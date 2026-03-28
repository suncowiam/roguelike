import { useState } from "react";

const SECTIONS = [
  {
    id: "overview",
    icon: "◈",
    title: "System Overview",
    color: "#C9A352",
    content: {
      type: "overview",
      summary: "A browser-based AI-powered cinematic roguelike. The Anthropic Claude API drives all dynamic content — story, NPCs, enemies, items, and dialogue — while the client manages game state, rendering, and turn logic locally with zero backend required.",
      pillars: [
        { label: "AI Story Engine", desc: "Claude generates the full narrative arc, characters, and floor events once at game start, then streams NPC dialogue on demand." },
        { label: "Local Game State", desc: "All player stats, inventory, combat, and progress live in React state. No server, no database — just the browser." },
        { label: "Cinematic Structure", desc: "10-floor dungeon maps to a 3-act film structure. The AI knows the full arc and writes content that escalates accordingly." },
        { label: "Procedural + Authored", desc: "Each run generates a unique story and villain, but the dramatic shape (introduction → escalation → climax) is always preserved." },
      ]
    }
  },
  {
    id: "gamedesign",
    icon: "✦",
    title: "Game Design",
    color: "#3A8A3A",
    content: {
      type: "gamedesign",
      pillars: [
        { label: "AI Story Engine", desc: "The AI generates the full narrative arc, villain, characters, and floor events once at game start, then streams NPC dialogue on demand. Every run is a unique story." },
        { label: "Local Game State", desc: "All player stats, inventory, combat, and progress live in React state. No server, no database — just the browser. State is serializable for save/load." },
        { label: "Cinematic Structure", desc: "10-floor dungeon maps to a 3-act film structure. The AI knows the full arc and writes content that escalates accordingly — introduction, betrayal, climax." },
        { label: "Procedural + Authored", desc: "Each run generates a unique story and villain, but the dramatic shape (introduction → escalation → climax) is always preserved." },
        { label: "Turn-Based Combat", desc: "Simple ATK/DEF formula with crits and per-floor enemy scaling. Fast enough to not interrupt the narrative flow between AI-generated moments." },
        { label: "Freeform NPC Dialogue", desc: "Players type anything to NPCs. The AI responds in character, constrained by the story arc and villain context. Lore clues are revealed organically." },
      ],
      coreLoop: [
        { step: "1", label: "Generate Level", detail: "Procedural 2D map generated — rooms, passageways, upstairs and downstairs placed. AI populates rooms with monsters, NPCs, and items." },
        { step: "2", label: "Navigate Map", detail: "Player moves the hero through rooms and corridors. Fog of war lifts as rooms are explored." },
        { step: "3", label: "Encounter", detail: "Entering a room triggers its contents — combat with monsters, dialogue with NPCs, or item pickup." },
        { step: "4", label: "Fight", detail: "Turn-based combat. Win → XP + gold + room cleared. Lose → game over." },
        { step: "5", label: "Talk", detail: "Freeform NPC dialogue. AI responds in character. Lore and hints revealed." },
        { step: "6", label: "Use Stairs", detail: "Downstairs → generate next level. Upstairs → return to previous level (already generated)." },
        { step: "7", label: "Escalate", detail: "Story escalates across 3 acts. Level 10 = boss room + AI-generated epilogue." },
      ],
      map: {
        algorithm: "BSP (Binary Space Partitioning) — splits the map into a binary tree of rectangular regions, then places a room in each leaf node and connects siblings with L-shaped corridors.",
        dimensions: { width: "80 tiles", height: "40 tiles", tileSize: "16px", minRoomSize: "5×5", maxRoomSize: "12×10" },
        tileTypes: [
          { type: "Floor", char: "·", desc: "Walkable. Default room and corridor interior." },
          { type: "Wall", char: "█", desc: "Impassable. Room and map boundary." },
          { type: "Door", char: "+", desc: "Passable. Marks room entrances. Can be open or closed." },
          { type: "Stairs Up", char: "<", desc: "Returns hero to the previous dungeon level." },
          { type: "Stairs Down", char: ">", desc: "Descends hero to the next dungeon level. Unlocked when all monsters in level are cleared." },
          { type: "Fog", char: " ", desc: "Unexplored tile. Hidden until the hero enters line-of-sight range." },
        ],
        roomTypes: [
          { type: "Entrance Room", color: "#2E7B7B", desc: "Hero spawns here. Contains upstairs < (except level 1). No monsters." },
          { type: "Monster Room", color: "#8B1A1A", desc: "1–4 monsters scaled to floor level. Cleared when all are defeated." },
          { type: "NPC Room", color: "#5A2E7B", desc: "1 NPC with contextual AI dialogue. May offer hints, lore, or items." },
          { type: "Treasure Room", color: "#C9A352", desc: "Contains 1–2 items. No monsters. May be locked (requires a key drop)." },
          { type: "Boss Room", color: "#6B0E0E", desc: "Level 10 only. Single boss monster. Contains downstairs >." },
          { type: "Empty Room", color: "#2A2A2A", desc: "No contents. Provides map geography and exploration reward." },
        ],
        populationRules: [
          "Each level has 10–18 rooms connected by corridors",
          "Monster density increases with level — floor 1 has 2–3 monster rooms, floor 10 has 6–8",
          "Exactly 1 NPC room per level (AI-populated from FloorData)",
          "Exactly 1 treasure room per level (item from FloorData, if present)",
          "Upstairs < always in entrance room · Downstairs > always in boss/exit room",
          "Items and monsters are placed by the AI content layer — map gen only reserves room types",
        ],
        fogOfWar: "Tiles are hidden until explored. Rooms reveal fully when entered. Corridors reveal tile-by-tile. Previously explored tiles remain visible but dimmed.",
      },
      monsters: {
        scalingFormula: "hp = 10 + (level × 8) · atk = 3 + (level × 2) · def = 1 + level · xp = 10 + (level × 5) · gold = 5 + (level × 3)",
        tiers: [
          { floors: "1–2", label: "Surface Vermin", color: "#5A7B3A", examples: ["Rat", "Giant Spider", "Skeleton"], hp: "18–26", atk: "5–7", def: "2–3", xp: "15–20", note: "Act I — tutorial difficulty. Low HP, minimal threat." },
          { floors: "3–5", label: "Dungeon Dwellers", color: "#7B5A1A", examples: ["Goblin Warrior", "Zombie", "Dark Slime", "Troll Shaman"], hp: "34–50", atk: "9–13", def: "4–6", xp: "25–35", note: "Act II begins. Introduce ATK variation and crit risk." },
          { floors: "6–8", label: "Corrupted Guardians", color: "#8B3A1A", examples: ["Stone Golem", "Vampire Thrall", "Plague Knight", "Shadow Wraith"], hp: "58–82", atk: "15–21", def: "7–9", xp: "40–55", note: "Mid Act II. Sustained threat. Player must manage HP carefully." },
          { floors: "9", label: "Villain's Elite", color: "#8B1A3A", examples: ["Death Knight", "Arcane Horror", "Corrupted Paladin"], hp: "90–110", atk: "23–27", def: "10–12", xp: "65–80", note: "Act III pre-boss. Near-boss difficulty. Stress test before floor 10." },
          { floors: "10", label: "Boss", color: "#6B0E0E", examples: ["The Villain (AI-named)"], hp: "200–240", atk: "28–34", def: "14–16", xp: "200", note: "Unique. Name and lore from StoryArc villain. 4× base stats. Drops ending key." },
        ],
        behaviorRules: [
          { rule: "Always attacks player", detail: "No special moves in v1 — all monsters use the standard damage formula." },
          { rule: "Scales with floor", detail: "Stats use the scaling formula above. Floor 10 boss uses a 4× multiplier on top." },
          { rule: "Multiple per room", detail: "Monster rooms have 1–4 monsters. Combat resolves one at a time (player picks target)." },
          { rule: "AI-named", detail: "Monster names and flavour text are provided by aiGenerateFloor() — the formula provides the stats." },
        ]
      },
      items: {
        dropRules: "Each level has exactly 1 treasure room with 1–2 items. Monsters have a 10% chance to drop a consumable on death. Boss always drops a unique item.",
        categories: [
          {
            name: "Consumables",
            color: "#3A8A3A",
            items: [
              { name: "Health Potion", effect: "+20 HP (capped at maxHp)", rarity: "Common", slot: null },
              { name: "Greater Health Potion", effect: "+45 HP (capped at maxHp)", rarity: "Uncommon", slot: null },
              { name: "Antidote", effect: "Removes poison status (v2)", rarity: "Common", slot: null },
              { name: "Elixir of Strength", effect: "+3 ATK for 3 floors", rarity: "Rare", slot: null },
            ]
          },
          {
            name: "Weapons",
            color: "#8B1A1A",
            items: [
              { name: "Iron Sword", effect: "+4 ATK", rarity: "Common", slot: "weapon" },
              { name: "Enchanted Blade", effect: "+7 ATK, +5% crit chance", rarity: "Uncommon", slot: "weapon" },
              { name: "Shadow Dagger", effect: "+5 ATK, first strike (player attacks twice on turn 1)", rarity: "Rare", slot: "weapon" },
              { name: "Villain's Weapon", effect: "+12 ATK (boss drop, unique per run — AI names it)", rarity: "Unique", slot: "weapon" },
            ]
          },
          {
            name: "Armour",
            color: "#2E7BAE",
            items: [
              { name: "Leather Armour", effect: "+3 DEF", rarity: "Common", slot: "armour" },
              { name: "Chain Mail", effect: "+6 DEF", rarity: "Uncommon", slot: "armour" },
              { name: "Plate Armour", effect: "+10 DEF, −1 ATK", rarity: "Rare", slot: "armour" },
              { name: "Shadow Cloak", effect: "+5 DEF, 10% dodge chance", rarity: "Rare", slot: "armour" },
            ]
          },
          {
            name: "Accessories",
            color: "#7B4AAA",
            items: [
              { name: "Ring of Vitality", effect: "+15 maxHp", rarity: "Uncommon", slot: "ring" },
              { name: "Amulet of Fortune", effect: "+50% gold from combat", rarity: "Uncommon", slot: "amulet" },
              { name: "Charm of Insight", effect: "Reveals all rooms on current level map", rarity: "Rare", slot: "charm" },
              { name: "Philosopher's Stone", effect: "+2 ATK, +2 DEF, +10 maxHp", rarity: "Unique", slot: "charm" },
            ]
          },
        ],
        rarityColors: { Common: "#7A6A50", Uncommon: "#2E7BAE", Rare: "#7B4AAA", Unique: "#C9A352" }
      },
      character: {
        startingStats: { STR: 5, INT: 5, DEX: 5, CON: 5 },
        pointsPerLevel: 2,
        stats: [
          { abbr: "STR", name: "Strength",     color: "#8B1A1A", icon: "⚔", effect: "Increases ATK",                              formula: "ATK = baseDmg + ⌊STR × 1.5⌋ + weapon",          base: 5, note: "Primary offensive stat. More STR means harder hits on every turn." },
          { abbr: "INT", name: "Intelligence", color: "#7B4AAA", icon: "✦", effect: "Unlocks deeper NPC dialogue & magic bonuses", formula: "INT ≥ 8 → extended · INT ≥ 12 → rare lore",      base: 5, note: "Soft stat — no direct damage formula. Expands AI NPC response depth and activates bonus effects on magic consumables." },
          { abbr: "DEX", name: "Dexterity",    color: "#2E7BAE", icon: "◈", effect: "Increases crit chance and dodge chance",      formula: "crit = 15% + (DEX × 0.5%) · dodge = DEX × 0.3%", base: 5, note: "Dual-purpose: boosts burst damage potential (crits) and survivability (dodge). Rewards evasive builds." },
          { abbr: "CON", name: "Constitution", color: "#3A8A3A", icon: "❤", effect: "Increases maximum HP",                        formula: "maxHp = 30 + (CON × 5)",                         base: 5, note: "Pure survivability. Pairs naturally with high-DEF armour builds. Essential for deep dungeon runs." },
        ],
        derivedStats: [
          { name: "ATK",          formula: "baseDmg + ⌊STR × 1.5⌋ + weapon bonus",              color: "#8B1A1A" },
          { name: "DEF",          formula: "armour bonus + ⌊CON × 0.5⌋",                         color: "#2E7BAE" },
          { name: "maxHp",        formula: "30 + (CON × 5) + accessory bonus",                    color: "#3A8A3A" },
          { name: "critChance",   formula: "15% + (DEX × 0.5%)",                                  color: "#C9A352" },
          { name: "dodgeChance",  formula: "DEX × 0.3%",                                           color: "#5A7BAE" },
          { name: "dialogueDepth",formula: "INT ≥ 8 → extended replies · INT ≥ 12 → rare lore",  color: "#7B4AAA" },
        ],
        xpThresholds: [
          { level: 1,  xp: 0,    points: 0, note: "Starting level" },
          { level: 2,  xp: 100,  points: 2, note: "" },
          { level: 3,  xp: 250,  points: 2, note: "" },
          { level: 4,  xp: 450,  points: 2, note: "" },
          { level: 5,  xp: 700,  points: 2, note: "" },
          { level: 6,  xp: 1000, points: 2, note: "" },
          { level: 7,  xp: 1350, points: 2, note: "" },
          { level: 8,  xp: 1750, points: 2, note: "" },
          { level: 9,  xp: 2200, points: 2, note: "" },
          { level: 10, xp: 2700, points: 2, note: "Max level" },
        ],
      },
      phases: [
        { id: "L", label: "Login", icon: "🔑", desc: "Player logs in or continues as guest. useAuth() resolves session. Existing SavedGame loaded if found.", color: "#2E7B7B", next: "T" },
        { id: "T", label: "Title Screen", icon: "🏰", desc: "Player sees game title. Clicks 'Begin Descent'. Guest users prompted to save progress via login.", color: "#C9A352", next: "GS" },
        { id: "GS", label: "Generate Story", icon: "✦", desc: "aiGenerateStory() called. Full StoryArc created. Loading screen shown.", color: "#AA6B2E", next: "GF", ai: true },
        { id: "GF", label: "Generate Level", icon: "⬇", desc: "aiGenerateFloor(n) populates rooms with monsters, NPCs, items. BSP map generated. Fog of war initialised.", color: "#2E7BAE", next: "MV", ai: true },
        { id: "MV", label: "Map View", icon: "🗺", desc: "2D dungeon map rendered. Hero placed in entrance room. Player navigates via keyboard or click. Fog of war active.", color: "#1A5A7A", next: "R" },
        { id: "R", label: "Enter Room", icon: "🚪", desc: "Hero steps into a room. Contents revealed. Triggers combat, NPC dialogue, or item pickup based on room type.", color: "#2A3A4A", next: "C/N/I" },
        { id: "C", label: "Combat", icon: "⚔", desc: "Turn-based fight. Player attacks, enemy retaliates. XP + gold on win. Room marked cleared.", color: "#8B1A1A", next: "MV" },
        { id: "N", label: "NPC Dialogue", icon: "💬", desc: "Freeform chat. aiNPCReply() on each message. Lore revealed.", color: "#2A1A5A", next: "MV", ai: true },
        { id: "I", label: "Item Pickup", icon: "🔴", desc: "Item added to inventory. Use heal / equip weapon / buff. Stats update immediately.", color: "#1A5A1A", next: "MV" },
        { id: "U", label: "Ascend", icon: "⬆", desc: "Hero steps on upstairs <. Returns to previous level map state (already generated, fog preserved).", color: "#2A3A2A", next: "MV" },
        { id: "D", label: "Descend", icon: "🪜", desc: "Hero steps on downstairs >. Unlocked when all monsters are cleared. Generates next level.", color: "#3A2A1A", next: "GF" },
        { id: "B", label: "Boss Room", icon: "👁", desc: "Level 10 final room. Single boss encounter. Victory = downstairs > to ending.", color: "#6B0E0E", next: "E" },
        { id: "E", label: "Ending", icon: "🌟", desc: "AI-generated epilogue. Credits roll. Restart option shown.", color: "#C9A352", next: "T" },
      ]
    }
  },
  {
    id: "layers",
    icon: "⬡",
    title: "Architecture Layers",
    color: "#2E7BAE",
    content: {
      type: "layers",
      layers: [
        {
          name: "User Auth Layer",
          color: "#1A3A3A",
          border: "#2E7B7B",
          items: ["LoginScreen", "useAuth (session state)", "JWT / session token", "Guest mode", "Persistent save (localStorage)"],
          note: "Guards game entry. Verifies identity before exposing the game loop. Guest mode bypasses auth for quick play.",
          models: [
            { name: "UserSession", color: "#2E7B7B", fields: [
              { f: "userId", t: "string", d: "Unique account identifier" },
              { f: "token", t: "string", d: "JWT or session token" },
              { f: "expiresAt", t: "number", d: "Token expiry timestamp" },
              { f: "isGuest", t: "boolean", d: "Guest mode flag — no persistence" },
            ]},
            { name: "UserProfile", color: "#4A9A7A", fields: [
              { f: "username", t: "string", d: "Display name" },
              { f: "email", t: "string", d: "Account email" },
              { f: "createdAt", t: "number", d: "Account creation timestamp" },
            ]},
            { name: "SavedGame", color: "#7B7B2E", fields: [
              { f: "userId", t: "string", d: "Owner of the save" },
              { f: "playerState", t: "PlayerState", d: "Snapshot of player stats and inventory" },
              { f: "currentFloor", t: "number", d: "Floor the player was on" },
              { f: "storyArc", t: "StoryArc", d: "Full story arc for the run" },
              { f: "savedAt", t: "number", d: "Save timestamp" },
            ]},
          ]
        },
        {
          name: "Monetization Layer",
          color: "#2A1F0A",
          border: "#7B5A1A",
          items: ["useTier (free | paid)", "AdBanner", "AdInterstitial", "useAdGate", "UpgradePrompt", "Stripe / payment provider"],
          note: "Free tier shows banner and interstitial ads between floors. Paid tier skips all ad gates. Upgrade prompt shown on key moments.",
          models: [
            { name: "UserTier", color: "#C9A352", fields: [
              { f: "tier", t: "free | paid", d: "Determines ad exposure and feature access" },
              { f: "subscribedAt", t: "number | null", d: "Paid subscription start timestamp" },
              { f: "expiresAt", t: "number | null", d: "Subscription expiry — null if lifetime" },
            ]},
            { name: "AdConfig", color: "#7B5A1A", fields: [
              { f: "provider", t: "string", d: "Ad network (e.g. Google AdSense)" },
              { f: "bannerSlot", t: "string", d: "Ad unit ID for persistent banner" },
              { f: "interstitialSlot", t: "string", d: "Ad unit ID for between-floor full-screen ad" },
              { f: "frequencyCap", t: "number", d: "Max interstitials shown per session" },
            ]},
          ]
        },
        {
          name: "Presentation Layer",
          color: "#1A3A2A",
          border: "#2E7B4A",
          items: ["TitleScreen", "FloorView", "CombatView", "NPCView", "InventoryPanel", "PlayerHUD", "FloorMap", "CombatLog"],
          note: "Pure React components. No business logic. All state passed as props."
        },
        {
          name: "Game State Layer",
          color: "#1A2A3A",
          border: "#2E5A7B",
          items: ["useGameState (central store)", "usePlayer (stats, inventory, XP)", "useCombat (turn engine)", "useFloor (current floor data)", "useNPC (conversation history)"],
          note: "Custom hooks manage all mutable state. State is serializable — save/load is possible.",
          models: [
            { name: "PlayerState", color: "#3A8A3A", fields: [
              { f: "name", t: "string", d: "Character name" },
              { f: "hp / maxHp", t: "number", d: "Health pool" },
              { f: "atk / def", t: "number", d: "Combat stats" },
              { f: "level / xp", t: "number", d: "Progression" },
              { f: "gold", t: "number", d: "Currency" },
              { f: "inventory", t: "Item[]", d: "Carried items" },
            ]},
            { name: "CombatState", color: "#8B1A1A", fields: [
              { f: "enemy", t: "Enemy", d: "Active opponent" },
              { f: "enemyHp", t: "number", d: "Current enemy health" },
              { f: "playerHp", t: "number", d: "Synced from PlayerState" },
              { f: "log", t: "LogEntry[]", d: "Turn-by-turn combat text" },
              { f: "phase", t: "active|won|lost", d: "Combat phase" },
              { f: "turn", t: "number", d: "Turn counter" },
            ]},
            { name: "NPCConversation", color: "#5A2E7B", fields: [
              { f: "npc", t: "NPC", d: "Active character" },
              { f: "messages", t: "Message[]", d: "Full conversation history" },
              { f: "loading", t: "boolean", d: "Awaiting AI reply" },
              { f: "revealed", t: "string[]", d: "Lore clues unlocked" },
            ]},
            { name: "DungeonMap", color: "#2E7B7B", fields: [
              { f: "level", t: "number", d: "Dungeon level this map belongs to" },
              { f: "width", t: "number", d: "Map width in tiles" },
              { f: "height", t: "number", d: "Map height in tiles" },
              { f: "tiles", t: "Tile[][]", d: "2D grid of tile data" },
              { f: "rooms", t: "Room[]", d: "All rooms on this level" },
              { f: "heroPos", t: "{ x, y }", d: "Current hero position on the map" },
              { f: "explored", t: "boolean[][]", d: "Fog of war — which tiles have been seen" },
            ]},
            { name: "Room", color: "#3A7B5A", fields: [
              { f: "id", t: "string", d: "Unique room identifier" },
              { f: "x / y", t: "number", d: "Top-left tile position" },
              { f: "w / h", t: "number", d: "Room dimensions in tiles" },
              { f: "type", t: "RoomType", d: "entrance | monster | npc | treasure | boss | empty" },
              { f: "entities", t: "Entity[]", d: "Monsters, NPCs, and items placed in this room" },
              { f: "cleared", t: "boolean", d: "True when all monsters in the room are defeated" },
            ]},
            { name: "Tile", color: "#5A7B3A", fields: [
              { f: "type", t: "TileType", d: "floor | wall | door | stairs_up | stairs_down" },
              { f: "x / y", t: "number", d: "Tile coordinates" },
              { f: "passable", t: "boolean", d: "Whether the hero can walk on this tile" },
              { f: "entity", t: "Entity | null", d: "Monster, NPC, or item occupying this tile" },
            ]},
          ]
        },
        {
          name: "AI Orchestration Layer",
          color: "#2A1A3A",
          border: "#5A2E7B",
          items: ["aiGenerateStory()", "aiGenerateFloor()", "aiNPCReply()", "aiJSON() parser", "Prompt templates"],
          note: "All AI calls route through AIProvider interface. Provider is injected at runtime — game logic never calls a vendor SDK directly.",
          models: [
            { name: "StoryArc", color: "#C9A352", fields: [
              { f: "title", t: "string", d: "Dungeon name" },
              { f: "subtitle", t: "string", d: "Tagline" },
              { f: "villain", t: "Villain", d: "Name, title, motivation, power" },
              { f: "hero", t: "string", d: "Player backstory" },
              { f: "theme", t: "string", d: "Core thematic conflict" },
              { f: "floors", t: "FloorBeat[10]", d: "Per-floor story beats" },
            ]},
            { name: "FloorData", color: "#2E7BAE", fields: [
              { f: "desc", t: "string", d: "3-sentence atmospheric description" },
              { f: "npcs", t: "NPC[]", d: "2–3 interactive characters" },
              { f: "enemies", t: "Enemy[]", d: "2–4 combat encounters" },
              { f: "item", t: "Item | null", d: "Optional loot drop" },
              { f: "storyEvent", t: "string", d: "Narrative moment text" },
              { f: "isFinal", t: "boolean", d: "Boss floor flag" },
            ]},
          ]
        },
        {
          name: "AI Provider Interface (Base Class)",
          color: "#1A1A2A",
          border: "#3A3A7B",
          items: ["AIProvider (abstract)", "callLLM(prompt, opts)", "streamResponse(prompt)", "parseJSON(raw)", "APIKeyManager", "ProviderConfig"],
          note: "Abstract base. Defines the contract all providers must implement. Swap Claude, MiniMax, OpenAI, or any LLM without touching game logic."
        },
        {
          name: "MiniMax API (Active Provider)",
          color: "#0A1A1A",
          border: "#1A6B6B",
          items: ["MiniMaxProvider extends AIProvider", "POST /v1/text/chatcompletion", "abab6.5s model", "max_tokens: 1200", "stream: true", "GroupId + API key auth"],
          note: "First concrete implementation. Derives from AIProvider base class. Claude, OpenAI, or others plug in by implementing the same interface."
        }
      ]
    }
  },
  {
    id: "ai",
    icon: "✦",
    title: "AI Call Design",
    color: "#AA6B2E",
    content: {
      type: "ai",
      calls: [
        {
          name: "aiGenerateStory()",
          trigger: "On game start — once per run",
          tokens: "~900",
          latency: "3–6s",
          input: "Number of floors, villain archetype request",
          output: "Full StoryArc JSON — title, villain backstory, 10 floor beats, hero motivation",
          prompt: `System: "You are a master dark fantasy storyteller. Return ONLY valid JSON."
User: "Craft a cinematic 10-floor dungeon story arc that unfolds like a film. Floors 1-2 = Act I (introduction), 3-7 = Act II (escalation/betrayal/revelation), 8-10 = Act III (climax/resolution). Villain must be tragic and sympathetic. Return: { title, subtitle, villain: {name, title, motivation, power}, hero, theme, floors: [{f, act, atm, beat}] }"`,
          color: "#C9A352"
        },
        {
          name: "aiGenerateFloor(n)",
          trigger: "On each floor descent — 10 times per run",
          tokens: "~1000",
          latency: "4–7s",
          input: "Floor number, story arc context, villain details, floor beat",
          output: "FloorData JSON — desc, npcs[], enemies[], item, storyEvent",
          prompt: `System: "Generate roguelike dungeon floor content. Return ONLY valid JSON."
User: "Floor {n}/10 of '{title}'. Villain: {villain.name} ({motivation}). Story beat: {act} — {beat}. Atmosphere: {atm}. Is final: {isFinal}. Generate: desc, 2-3 npcs with roles/secrets, 2-4 scaled enemies, optional item, storyEvent."`,
          color: "#7B5A2E"
        },
        {
          name: "aiNPCReply()",
          trigger: "Each NPC message sent by player",
          tokens: "~400",
          latency: "1–3s",
          input: "NPC profile, full story arc, conversation history, player message",
          output: "Plain text NPC reply — in character, may reveal lore clues",
          prompt: `System: "You are {npc.name}, a {npc.role} in a dark dungeon. Speak in character. Weave in story lore naturally. Never break the fourth wall. You know: {npc.knows}."
User: [full conversation history + new player message]`,
          color: "#5A3A1A"
        },
      ]
    }
  },
  {
    id: "combat",
    icon: "⚔",
    title: "Combat System",
    color: "#8B1A1A",
    content: {
      type: "combat",
      rules: [
        { label: "Initiative", desc: "Player always goes first each turn." },
        { label: "Damage Formula", desc: "dmg = max(1, ATK − DEF + rand(−4, +4)). Critical hit (15% chance): dmg × 1.8." },
        { label: "Enemy AI", desc: "Enemies always attack the player. No special moves in v1." },
        { label: "Death", desc: "If player HP ≤ 0, game over. Return to title." },
        { label: "Victory", desc: "Enemy HP ≤ 0 → award XP + gold → enemy marked dead → floor view returns." },
        { label: "Leveling", desc: "XP thresholds: 100, 250, 450, 700, 1000, 1350... On level-up: +10 maxHP, +2 ATK, +1 DEF." },
        { label: "Scaling", desc: "Enemy ATK/DEF/HP scale with floor number. Floor 10 boss has 4× base stats." },
      ],
      formula: "damage = max(1,  ATK − DEF  +  rand(−4 … +4))\ncrit = 15% chance → damage × 1.8\nlevel_hp = 10 × (level − 1)\nlevel_atk = 2 × (level − 1)"
    }
  },
  {
    id: "state",
    icon: "⟳",
    title: "State Management",
    color: "#5A2E7B",
    content: {
      type: "state",
      strategy: "Single-file React app using useState hooks. No Redux, no Zustand. All state lives in the root component and is passed down as props. Suitable for a game of this scope.",
      stores: [
        { name: "scene", type: "string", desc: "'title' | 'loading' | 'floor' | 'combat' | 'npc' | 'gameover' | 'victory'" },
        { name: "story", type: "StoryArc | null", desc: "Generated once at game start. Persists for the full run." },
        { name: "floorNum", type: "number", desc: "1–10. Increments on descent." },
        { name: "floorData", type: "FloorData | null", desc: "Generated per floor. Replaced on descent." },
        { name: "player", type: "PlayerState", desc: "HP, ATK, DEF, level, XP, gold. Mutated by combat + items." },
        { name: "inventory", type: "Item[]", desc: "Items collected. Max 8 slots recommended." },
        { name: "killed", type: "Set<string>", desc: "Enemy IDs defeated on current floor." },
        { name: "combat", type: "CombatState | null", desc: "Active only during a fight. Null otherwise." },
        { name: "npcState", type: "NPCConversation | null", desc: "Active only during NPC dialogue. Null otherwise." },
        { name: "log", type: "LogEntry[]", desc: "Global event log. Last 40 entries kept." },
      ]
    }
  },
  {
    id: "scalability",
    icon: "↗",
    title: "Scaling & Extensions",
    color: "#2E7BAE",
    content: {
      type: "extensions",
      phases: [
        {
          label: "v1 — MVP (Current Design)",
          color: "#1A3A1A",
          border: "#3A8A3A",
          items: [
            "Single-file React app, no backend",
            "10 floors, 3-act story structure",
            "Turn-based combat, freeform NPC chat",
            "AI generates story + floor + NPC replies",
            "Browser localStorage for save state",
          ]
        },
        {
          label: "v2 — Enhanced Gameplay",
          color: "#1A2A3A",
          border: "#2E7BAE",
          items: [
            "Character classes (Rogue, Mage, Knight) with unique abilities",
            "Merchant NPC with shop system",
            "Status effects: poison, stun, bleed",
            "Multiple enemy attack patterns",
            "Map generation with branching paths",
          ]
        },
        {
          label: "v3 — Backend + Persistence",
          color: "#2A1A3A",
          border: "#7B2E7B",
          items: [
            "API proxy server (Next.js / Express) to protect API key",
            "User accounts + persistent run history",
            "Leaderboard with run stats",
            "Streamed NPC dialogue (SSE) for faster perceived response",
            "Run seed system for shareable dungeons",
          ]
        },
        {
          label: "v4 — AI Asset Generation",
          color: "#3A1A1A",
          border: "#8B2E2E",
          items: [
            "DALL-E / Stability AI for floor and enemy portraits",
            "AI-generated ambient music via Suno API",
            "Voice synthesis for NPC dialogue (ElevenLabs)",
            "Dynamic map rendering with ASCII or SVG art",
            "Multimodal: player uploads image → becomes hero portrait",
          ]
        },
      ]
    }
  },
  {
    id: "risks",
    icon: "⚠",
    title: "Risks & Mitigations",
    color: "#AA2E2E",
    content: {
      type: "risks",
      items: [
        { risk: "AI returns malformed JSON", severity: "High", mitigation: "Wrap all AI calls in try/catch. Strip markdown fences. Regex-extract first {...} block. Retry once on failure. Fallback to hardcoded floor if retry fails." },
        { risk: "API key exposed client-side", severity: "High", mitigation: "v1: acceptable for prototype. v2+: route all AI calls through a lightweight proxy (Next.js API route or Cloudflare Worker)." },
        { risk: "Slow AI response = bad UX", severity: "Medium", mitigation: "Pre-generate the next floor while player is on current floor. Show loading with atmospheric text. Stream NPC replies using SSE in v3." },
        { risk: "NPC dialogue breaks immersion", severity: "Medium", mitigation: "Strong system prompt with character voice and forbidden phrases. Pass full story arc as context. Include anti-hallucination guard." },
        { risk: "Story loses coherence across floors", severity: "Medium", mitigation: "Include villain backstory + floor beat in every floor prompt. AI always knows the arc. Floor context window is cumulative." },
        { risk: "Game too easy / too hard", severity: "Low", mitigation: "Enemy stat scaling formula tunable per-floor. Difficulty selector at title screen adjusts multipliers. XP curve is easily rebalanced." },
      ]
    }
  },
  {
    id: "monetization",
    icon: "💰",
    title: "Monetization",
    color: "#C9A352",
    content: {
      type: "monetization",
      tiers: [
        {
          name: "Free",
          color: "#7B5A1A",
          price: "Free",
          apiSource: "User's own API key",
          features: [
            { label: "Full 10-floor dungeon", included: true },
            { label: "AI story & NPC dialogue", included: true },
            { label: "User supplies their own Claude API key", included: true },
            { label: "Save progress", included: true },
            { label: "Banner ad (persistent footer)", included: false },
            { label: "Interstitial ad between floors", included: false },
            { label: "Upgrade prompt at key moments", included: false },
          ]
        },
        {
          name: "Paid",
          color: "#C9A352",
          price: "One-time $6.99",
          apiSource: "User's own API key",
          features: [
            { label: "Full 10-floor dungeon", included: true },
            { label: "AI story & NPC dialogue", included: true },
            { label: "User supplies their own Claude API key", included: true },
            { label: "No ads", included: true },
            { label: "Unlimited run history", included: true },
            { label: "Early access to new content", included: true },
          ]
        },
        {
          name: "Subscription",
          color: "#7B2E7B",
          price: "$4.99 / month",
          apiSource: "Developer supplies API calls",
          features: [
            { label: "Full 10-floor dungeon", included: true },
            { label: "AI story & NPC dialogue", included: true },
            { label: "No API key needed — we cover all AI calls", included: true },
            { label: "No ads", included: true },
            { label: "Unlimited run history", included: true },
            { label: "Early access to new content", included: true },
          ]
        }
      ],
      adPlacements: [
        { placement: "Footer Banner", trigger: "Always visible during gameplay", format: "320×50 or responsive leaderboard", gate: "Free tier only" },
        { placement: "Floor Interstitial", trigger: "Descending to floors 3, 6, 9", format: "Full-screen with 5s skip timer", gate: "Free tier only, max 3/session" },
        { placement: "Game Over Interstitial", trigger: "Player HP reaches 0", format: "Full-screen with upgrade CTA", gate: "Free tier only" },
      ],
      upgradeMoments: [
        { moment: "Floor 3 descent", reason: "Player is engaged — first interstitial ad shown" },
        { moment: "Boss floor reached", reason: "Emotional peak — offer uninterrupted endgame" },
        { moment: "Game over screen", reason: "Loss state — offer a fresh start without ads" },
        { moment: "NPC reveals major lore", reason: "High immersion moment broken by ad" },
      ],
      projectionDefaults: {
        players: 10000,
        paidConversion: 3,
        subConversion: 5,
        subscriptionPrice: 4.99,
        apiCostPerRun: 0.18,
        runsPerSubPerMonth: 8,
        adRpm: 2.50,
        adsPerSession: 4,
        sessionsPerMonth: 8,
      },
      milestones: [1000, 10000, 50000, 100000],
      comparables: [
        {
          category: "Browser Roguelikes",
          color: "#2E7BAE",
          games: [
            { name: "Realm of the Mad God", peak: "~1M MAU", total: "10M+ registered", avgMonthly: "200k–400k MAU", genre: "Bullet Hell Shooter", payModel: "F2P + cosmetic IAP" },
            { name: "Kingsroad", peak: "~500k MAU", total: "5M+ registered", avgMonthly: "100k–200k MAU", genre: "ARPG", payModel: "F2P + IAP" },
            { name: "Candybox", peak: "~2M sessions/day", total: "Est. 5M+ plays", avgMonthly: "No persistent data", genre: "Idle / Text Adventure", payModel: "Free (no monetization)" },
          ],
          strategies: [
            "Cosmetic microtransactions — skins, character variants",
            "Energy/stamina systems to gate play speed",
            "One-time 'supporter' purchase to remove ads",
          ]
        },
        {
          category: "Mobile Roguelikes",
          color: "#3A8A3A",
          games: [
            { name: "Archero", peak: "~10M MAU (2020)", total: "50M+ downloads", avgMonthly: "3M–5M MAU", genre: "Bullet Hell Shooter", payModel: "F2P + gacha IAP" },
            { name: "Soul Knight", peak: "~8M MAU", total: "100M+ downloads", avgMonthly: "2M–4M MAU", genre: "Bullet Hell Shooter", payModel: "F2P + IAP" },
            { name: "Hades' Star", peak: "~300k MAU", total: "2M+ downloads", avgMonthly: "80k–150k MAU", genre: "Strategy / 4X", payModel: "F2P + IAP" },
          ],
          strategies: [
            "Freemium with hard paywalls on gear and characters",
            "Battle pass (~$4.99/mo) for exclusive seasonal content",
            "5% conversion rate is the industry benchmark",
          ]
        },
        {
          category: "Narrative / Text Adventure",
          color: "#7B4AAA",
          games: [
            { name: "Fallen London", peak: "~200k MAU", total: "1M+ registered", avgMonthly: "50k–100k MAU", genre: "Narrative RPG", payModel: "F2P + premium currency" },
            { name: "Choice of Games (catalog)", peak: "~500k MAU", total: "8M+ purchases across titles", avgMonthly: "150k–300k MAU", genre: "Interactive Fiction", payModel: "Premium ($3.99–$9.99/title)" },
          ],
          strategies: [
            "Episodic unlocks — first 2 floors free, pay to continue",
            "'Fate' currency for premium story branches",
            "One-time full unlock ($3.99–$9.99) as the top conversion path",
          ]
        },
        {
          category: "AI Generative Games (Pioneer)",
          color: "#AA6B2E",
          games: [
            { name: "AI Dungeon", peak: "~1.5M MAU (2020–2021)", total: "8M+ downloads", avgMonthly: "~1.5M MAU (declining)", genre: "AI Interactive Fiction", payModel: "Freemium · $9.99–$49.99/mo tiers" },
          ],
          strategies: [
            "Tiered API access — free users get limited AI calls per day",
            "Paid users get unlimited generation",
            "Moved from subscription to credit system after user backlash — avoid this",
          ]
        },
        {
          category: "AI Roleplay Platforms (2022–2025)",
          color: "#C0392B",
          games: [
            { name: "Character.AI", peak: "28M MAU (mid-2024)", total: "200M+ monthly site visits", avgMonthly: "~20M MAU", genre: "AI Social Roleplay", payModel: "Freemium · $9.99/mo c.ai+" },
            { name: "Talkie AI", peak: "11M MAU (mid-2024)", total: "Top 5 US entertainment app", avgMonthly: "~8M MAU", genre: "AI Character Roleplay", payModel: "Freemium · $9.99/mo" },
            { name: "Janitor AI", peak: "2M DAU (2025)", total: "15M+ users", avgMonthly: "~2M DAU", genre: "AI Character Roleplay", payModel: "Freemium · BYOK or paid credits" },
            { name: "Chai AI", peak: "4M MAU / 1M+ DAU", total: "100M+ convos/mo", avgMonthly: "~4M MAU", genre: "AI Character Roleplay", payModel: "Freemium · ~$13.99/mo" },
          ],
          strategies: [
            "Freemium with premium subscription removing wait times and unlocking better AI models",
            "User-generated characters drive content — platform hosts, creator community retains users",
            "BYOK (bring your own API key) as a free-tier unlock — same model as this game",
          ]
        },
        {
          category: "AI Narrative Games (2023–2025)",
          color: "#5A2E7B",
          games: [
            { name: "Death by AI", peak: "700k DAU (launch week)", total: "20M+ total players", avgMonthly: "Est. 3M–5M MAU at peak", genre: "AI Party Survival RPG", payModel: "Free (Inworld-powered)" },
            { name: "NovelAI", peak: "40k+ users at launch (2021)", total: "Undisclosed", avgMonthly: "Undisclosed", genre: "AI Story / Fiction RPG", payModel: "Subscription only · $10–$25/mo" },
            { name: "Hidden Door", peak: "Beta / waitlist only", total: "Undisclosed", avgMonthly: "Undisclosed", genre: "AI Social Narrative RPG", payModel: "TBD (well-funded beta)" },
            { name: "RPGGO.AI", peak: "~52k visits/mo", total: "Niche", avgMonthly: "~32k visits/mo", genre: "AI Open-World Text RPG", payModel: "Freemium + creator credits" },
          ],
          strategies: [
            "Multiplayer AI party format (Death by AI) drove viral word-of-mouth at zero ad spend",
            "Subscription-only (NovelAI) works for niche literary audience willing to pay for quality",
            "Creator economy model — let users build and monetise AI worlds (RPGGO, Saga RPG)",
          ]
        },
      ],
      keyTakeaway: "The strongest comparable is AI Dungeon — same AI-generated narrative core. A one-time full-unlock IAP ($4.99–$7.99) alongside the subscription tier typically outperforms subscription-only for this genre, since players resist recurring charges for a game they may finish in one session.",
      thisGame: {
        name: "AI Roguelike (This Game)",
        genre: "AI Roguelite",
        subGenres: ["Narrative RPG", "Turn-Based RPG"],
        tags: ["roguelite", "narrative", "turn-based", "ai-generated", "fantasy", "browser", "singleplayer"],
        marketGap: "No comparable is simultaneously browser-based + AI-generated + narrative roguelite. This is the gap."
      }
    }
  },
  {
    id: "marketing",
    icon: "📣",
    title: "Marketing",
    color: "#2E7BAE",
    content: {
      type: "marketing",
      organic: [
        { channel: "Reddit", detail: "r/roguelikes, r/WebGames, r/artificial", effort: "Medium", cost: "Free" },
        { channel: "TikTok / YouTube Shorts", detail: "\"AI writes my dungeon story\" hook — natural short-form content", effort: "High", cost: "Free" },
        { channel: "Hacker News (Show HN)", detail: "AI angle is strong here — technical audience, high virality potential", effort: "Low", cost: "Free" },
        { channel: "itch.io listing", detail: "Large browser game audience, curated indie discovery", effort: "Low", cost: "Free" },
        { channel: "ProductHunt launch", detail: "Strong for AI-powered apps, coordinate upvotes on launch day", effort: "Medium", cost: "Free" },
      ],
      paid: [
        { channel: "Reddit Ads", targeting: "r/gaming, r/roguelikes", cpc: "$0.50–$2.00 CPC", budget: "$200–$500/mo" },
        { channel: "TikTok Ads", targeting: "Viral reach, younger audience", cpc: "$1–$3 CPM", budget: "$300–$800/mo" },
        { channel: "Google UAC", targeting: "Intent-based search", cpc: "$0.80–$2.50 CPC", budget: "$500–$1,000/mo" },
        { channel: "YouTube Pre-roll", targeting: "Gameplay demos", cpc: "$5–$15 CPM", budget: "$300–$600/mo" },
        { channel: "Facebook / Instagram", targeting: "Broad reach, retargeting", cpc: "$1–$4 CPM", budget: "$200–$500/mo" },
      ],
      influencers: [
        { tier: "Micro", range: "5k–50k subs", audience: "Roguelike / indie game YouTubers", cost: "$50–$300 per post", roi: "Best" },
        { tier: "Mid", range: "50k–500k subs", audience: "General gaming", cost: "$500–$3,000 per post", roi: "Good" },
        { tier: "Macro", range: "500k+ subs", audience: "Broad gaming audience", cost: "$5,000–$25,000+ per post", roi: "Risky" },
      ],
      retention: [
        { tactic: "Email capture at login + newsletter", cost: "$0–$30/mo (Mailchimp free tier)" },
        { tactic: "Discord community", cost: "Free" },
        { tactic: "Browser push notifications", cost: "Free" },
      ],
      launchPlan: [
        { phase: "Pre-launch", focus: "itch.io, Reddit, Hacker News, ProductHunt", budget: "~$0" },
        { phase: "Launch Month", focus: "2–3 micro-influencers + Reddit Ads", budget: "~$800–$1,500" },
        { phase: "Growth Phase", focus: "TikTok Ads + Google UAC", budget: "~$1,000–$2,000/mo" },
      ],
      hook: "The AI angle is your biggest organic hook — \"an AI writes a unique story every run\" is a natural short-form video concept. A single TikTok showing the AI generating a villain backstory in real time could drive thousands of free installs before you spend anything on ads.",
      seo: {
        warning: "The game itself is client-rendered React — Google sees very little. SEO must live outside the game.",
        works: [
          { tactic: "Landing page", detail: "Static/SSR page separate from the game. Target: \"browser roguelike\", \"AI dungeon generator\", \"free roguelike no download\", \"AI story game\"", cost: "$0 self-built · $500–$2,000 if hired", roi: "High" },
          { tactic: "Blog / content", detail: "Posts like \"How AI generates your dungeon story\" or \"Best browser roguelikes in 2026\" target players already searching the genre", cost: "$0 DIY · $50–$200/post outsourced", roi: "High (slow burn)" },
          { tactic: "itch.io listing", detail: "itch.io pages rank well on Google for game searches — optimise tags and description carefully", cost: "Free", roi: "High" },
          { tactic: "Backlinks", detail: "List on IndieDB, GameJolt, and indie game directories. One gaming blog mention outweighs months of on-page SEO", cost: "Free outreach · $100–$500 PR pitch service", roi: "Medium" },
        ],
        doesntWork: [
          "Ranking the game page itself — React SPAs are not crawlable without SSR",
          "Generic keywords like \"roguelike\" or \"free game\" — too competitive",
        ],
        timeline: "Expect 3–6 months before SEO drives meaningful traffic. Treat as a secondary channel at launch — prioritise Reddit, ProductHunt, and itch.io first."
      }
    }
  },
  {
    id: "prototype",
    icon: "⚒",
    title: "Prototype Roadmap",
    color: "#3A8A3A",
    content: {
      type: "prototype",
      approaches: [
        { label: "AI Video Generation", time: "1–2 days", convincing: "Low", verdict: "skip", note: "Can't show real mechanics. Use only for mood trailer alongside a real prototype." },
        { label: "Clickable Mockup (v0/Bolt)", time: "4–8 hours", convincing: "Medium", verdict: "fast", note: "Paste architecture.jsx as context. Hardcoded data, no API. Good for early feedback." },
        { label: "Hardcoded Prototype", time: "1–2 days", convincing: "High", verdict: "good", note: "Real UI, dummy story data. Demonstrates the full loop without live API costs." },
        { label: "Live Prototype (real API)", time: "3–5 days", convincing: "Highest", verdict: "best", note: "AI generates story live in the browser. The only way to truly sell the concept." },
      ],
      days: [
        {
          day: "Day 1",
          label: "Shell + Title Screen",
          color: "#1A3A2A",
          border: "#2E7B4A",
          tasks: [
            "Scaffold single-file React app (index.html + main.jsx + game.jsx)",
            "Build TitleScreen component — game title, villain teaser, Begin Descent button",
            "Wire Claude API key input (stored in localStorage, never hardcoded)",
            "Call aiGenerateStory() on click — display loading screen with atmospheric text",
            "Render StoryArc title, villain name, and hero motivation on success",
          ],
          deliverable: "Playable title screen that calls Claude and shows a generated story arc"
        },
        {
          day: "Day 2",
          label: "Floor View + Atmosphere",
          color: "#1A2A3A",
          border: "#2E5A7B",
          tasks: [
            "Call aiGenerateFloor(1) after story generation completes",
            "Build FloorView — atmosphere text, enemy list, NPC list, item (if any)",
            "Add PlayerHUD — HP bar, level, gold, floor number",
            "Show story event text for the current floor",
            "Add Descend button (disabled until all enemies are dead)",
          ],
          deliverable: "First floor renders with AI-generated atmosphere and characters"
        },
        {
          day: "Day 3",
          label: "Combat System",
          color: "#2A1A1A",
          border: "#7B2E2E",
          tasks: [
            "Build CombatView — enemy stats, player stats, attack/flee buttons",
            "Implement turn engine: player attacks → enemy retaliates → check win/loss",
            "Apply damage formula: max(1, ATK − DEF + rand(−4, +4)), 15% crit × 1.8",
            "Award XP + gold on enemy death, mark enemy as killed",
            "Handle game over (player HP ≤ 0) → return to title",
          ],
          deliverable: "Full turn-based combat loop with XP and gold rewards"
        },
        {
          day: "Day 4",
          label: "NPC Dialogue + Items",
          color: "#2A1A3A",
          border: "#5A2E7B",
          tasks: [
            "Build NPCView — character portrait (emoji/icon), conversation history, text input",
            "Call aiNPCReply() on each player message, stream response into UI",
            "Pass full StoryArc + NPC personality as context in every prompt",
            "Build InventoryPanel — item list, use/equip buttons, stat effects",
            "Apply item effects to PlayerState on use (heal HP, boost ATK/DEF)",
          ],
          deliverable: "Live AI NPC conversations and a working inventory system"
        },
        {
          day: "Day 5",
          label: "Polish + Demo Recording",
          color: "#1A2A1A",
          border: "#3A7B3A",
          tasks: [
            "Wire floor descend → aiGenerateFloor(n+1) for floors 2 and 3",
            "Add CSS transitions: fade between scenes, combat log scroll animation",
            "Add Google Fonts (Cinzel, IM Fell English) for the dark fantasy aesthetic",
            "Test full loop: title → story → floor 1 → combat → NPC → floor 2 → floor 3",
            "Record 60–90 second screen capture showing AI generating content live",
          ],
          deliverable: "Shareable prototype covering 3 floors with live AI generation"
        },
      ],
      demoScript: [
        { beat: "0:00–0:10", action: "Open the game — show the title screen. Click Begin Descent." },
        { beat: "0:10–0:25", action: "Watch the AI generate a villain backstory and dungeon name live." },
        { beat: "0:25–0:45", action: "Explore floor 1 — read atmosphere text, enter combat, win a fight." },
        { beat: "0:45–1:05", action: "Talk to an NPC — ask about the villain, watch AI respond in character." },
        { beat: "1:05–1:20", action: "Descend to floor 2 — new AI-generated atmosphere, new enemies." },
        { beat: "1:20–1:30", action: "End on the floor 2 reveal — cut. The AI just wrote all of that." },
      ]
    }
  }
];

const pill = (label, color = "#C9A352") => (
  <span style={{ background: color + "22", border: `1px solid ${color}44`, color, padding: "2px 8px", borderRadius: 2, fontSize: 10, fontFamily: "'Cinzel', serif", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
    {label}
  </span>
);

function GameDesignSection({ content }) {
  const [tab, setTab] = useState("pillars");
  const [activePhase, setActivePhase] = useState(null);
  const tabs = [{ id: "pillars", label: "Design Pillars" }, { id: "loop", label: "Core Loop" }, { id: "map", label: "Dungeon Map" }, { id: "monsters", label: "Monsters" }, { id: "items", label: "Items" }, { id: "character", label: "Character" }, { id: "flow", label: "Game Flow" }];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      <div style={{ display: "flex", gap: 2, borderBottom: "1px solid #2C1F13", marginBottom: 20 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab === t.id ? "#1A1208" : "transparent",
            border: "1px solid " + (tab === t.id ? "#3A8A3A66" : "transparent"),
            borderBottom: tab === t.id ? "1px solid #1A1208" : "1px solid transparent",
            marginBottom: -1, color: tab === t.id ? "#3A8A3A" : "#4A3A2A",
            fontFamily: "'Cinzel', serif", fontSize: 11, padding: "7px 18px",
            borderRadius: "3px 3px 0 0", cursor: "pointer", letterSpacing: "0.05em", transition: "color 0.15s",
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "pillars" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
          {content.pillars.map(p => (
            <div key={p.label} style={{ background: "#0E0A06", border: "1px solid #2C1F13", borderRadius: 3, padding: "14px 16px" }}>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: "#3A8A3A", marginBottom: 6, fontWeight: 600 }}>{p.label}</div>
              <div style={{ fontSize: 12, color: "#9A8A6A", lineHeight: 1.7 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "loop" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {content.coreLoop.map((s, i) => (
            <div key={s.step} style={{ display: "grid", gridTemplateColumns: "48px 1fr", alignItems: "stretch" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#0A0806", border: "2px solid #3A8A3A", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cinzel', serif", fontSize: 12, color: "#3A8A3A", fontWeight: 700, flexShrink: 0, zIndex: 1 }}>{s.step}</div>
                {i < content.coreLoop.length - 1 && <div style={{ width: 2, flex: 1, background: "#1A3A1A", margin: "2px 0" }} />}
              </div>
              <div style={{ padding: "4px 0 16px 12px" }}>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: "#C9A352", fontWeight: 600, marginBottom: 3 }}>{s.label}</div>
                <div style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.7 }}>{s.detail}</div>
              </div>
            </div>
          ))}
          <div style={{ marginTop: 4, marginLeft: 48, fontSize: 11, color: "#3A2A1A", fontStyle: "italic" }}>↻ Loop repeats for floors 1–9 · Floor 10 triggers boss + ending</div>
        </div>
      )}

      {tab === "map" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Algorithm + dimensions */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 12 }}>
            <div style={{ background: "#0A0806", border: "1px solid #2E7B7B44", borderRadius: 3, padding: "14px 16px" }}>
              <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#2E7B7B", marginBottom: 8 }}>GENERATION ALGORITHM</div>
              <div style={{ fontSize: 12, color: "#C0B090", lineHeight: 1.8 }}>{content.map.algorithm}</div>
            </div>
            <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "14px 16px" }}>
              <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>DIMENSIONS</div>
              {Object.entries(content.map.dimensions).map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", borderBottom: "1px solid #150F09" }}>
                  <span style={{ fontSize: 10, color: "#4A3A2A", fontFamily: "'Cinzel', serif", textTransform: "uppercase", letterSpacing: "1px" }}>{k.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 11, color: "#C9A352" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tile types */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>TILE TYPES</div>
            <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "40px 120px 1fr", background: "#0E0A06", borderBottom: "1px solid #2C1F13", padding: "6px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#4A3A2A" }}>
                <span>CHAR</span><span>TYPE</span><span>DESCRIPTION</span>
              </div>
              {content.map.tileTypes.map(t => (
                <div key={t.type} style={{ display: "grid", gridTemplateColumns: "40px 120px 1fr", padding: "7px 14px", borderBottom: "1px solid #150F09", alignItems: "center" }}>
                  <span style={{ fontFamily: "monospace", fontSize: 16, color: "#C9A352", textAlign: "center" }}>{t.char}</span>
                  <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#9A8A6A", fontWeight: 600 }}>{t.type}</span>
                  <span style={{ fontSize: 11, color: "#6A5A40", lineHeight: 1.6 }}>{t.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Room types */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>ROOM TYPES</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
              {content.map.roomTypes.map(r => (
                <div key={r.type} style={{ background: "#0A0806", border: `1px solid ${r.color}44`, borderRadius: 3, padding: "10px 14px" }}>
                  <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: r.color, fontWeight: 700, marginBottom: 4 }}>{r.type}</div>
                  <div style={{ fontSize: 11, color: "#7A6A50", lineHeight: 1.6 }}>{r.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Population rules */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>POPULATION RULES</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {content.map.populationRules.map((r, i) => (
                <div key={i} style={{ display: "flex", gap: 8, fontSize: 11, color: "#9A8A6A", lineHeight: 1.6, background: "#0A0806", border: "1px solid #1C1208", borderRadius: 3, padding: "7px 12px" }}>
                  <span style={{ color: "#2E7B7B", fontFamily: "monospace", flexShrink: 0 }}>{i + 1}.</span>{r}
                </div>
              ))}
            </div>
          </div>

          {/* Fog of war */}
          <div style={{ background: "#0A0806", border: "1px solid #1A2A1A", borderRadius: 3, padding: "10px 14px", fontSize: 11, color: "#7A8A6A", lineHeight: 1.7 }}>
            <span style={{ fontFamily: "'Cinzel', serif", color: "#3A8A3A", fontWeight: 700 }}>Fog of War — </span>{content.map.fogOfWar}
          </div>

        </div>
      )}

      {tab === "monsters" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Scaling formula */}
          <div style={{ background: "#0A0604", border: "1px solid #2A1414", borderRadius: 3, padding: "12px 16px" }}>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#5A2A2A", marginBottom: 8 }}>STAT SCALING FORMULA</div>
            <pre style={{ fontFamily: "monospace", fontSize: 12, color: "#C0A080", lineHeight: 1.8 }}>{content.monsters.scalingFormula}</pre>
          </div>

          {/* Tier table */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>MONSTER TIERS BY FLOOR</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {content.monsters.tiers.map(t => (
                <div key={t.floors} style={{ background: "#0A0806", border: `1px solid ${t.color}44`, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "60px 160px 1fr 60px 60px 60px 60px", background: `${t.color}18`, borderBottom: `1px solid ${t.color}33`, padding: "7px 14px", alignItems: "center", gap: 8 }}>
                    <span style={{ fontFamily: "monospace", fontSize: 11, color: t.color, fontWeight: 700 }}>F{t.floors}</span>
                    <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: t.color, fontWeight: 600 }}>{t.label}</span>
                    <span style={{ fontSize: 10, color: "#6A5A40", fontStyle: "italic" }}>{t.examples.join(" · ")}</span>
                    {[["HP", t.hp], ["ATK", t.atk], ["DEF", t.def], ["XP", t.xp]].map(([lbl, val]) => (
                      <div key={lbl} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 8, color: "#4A3A2A", fontFamily: "'Cinzel', serif", letterSpacing: "1px" }}>{lbl}</div>
                        <div style={{ fontFamily: "monospace", fontSize: 10, color: "#C9A352" }}>{val}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: "5px 14px", fontSize: 10, color: "#6A5A40", fontStyle: "italic" }}>↳ {t.note}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Behavior rules */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>BEHAVIOR RULES</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 8 }}>
              {content.monsters.behaviorRules.map(r => (
                <div key={r.rule} style={{ background: "#0A0806", border: "1px solid #2A1414", borderRadius: 3, padding: "10px 14px" }}>
                  <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#C0392B", fontWeight: 600, marginBottom: 4 }}>{r.rule}</div>
                  <div style={{ fontSize: 11, color: "#7A6A50", lineHeight: 1.6 }}>{r.detail}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {tab === "items" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Drop rules */}
          <div style={{ background: "#0A0806", border: "1px solid #C9A35233", borderRadius: 3, padding: "10px 14px", fontSize: 12, color: "#C0B090", lineHeight: 1.7 }}>
            <span style={{ fontFamily: "'Cinzel', serif", color: "#C9A352", fontWeight: 700 }}>Drop Rules — </span>{content.items.dropRules}
          </div>

          {/* Item categories */}
          {content.items.categories.map(cat => (
            <div key={cat.name} style={{ background: "#0A0806", border: `1px solid ${cat.color}44`, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ background: `${cat.color}18`, borderBottom: `1px solid ${cat.color}33`, padding: "8px 14px", fontFamily: "'Cinzel', serif", fontSize: 12, color: cat.color, fontWeight: 700 }}>{cat.name}</div>
              <div style={{ display: "grid", gridTemplateColumns: "160px 1fr 80px 80px", background: "#0E0A06", borderBottom: "1px solid #1C1208", padding: "5px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#4A3A2A" }}>
                <span>ITEM</span><span>EFFECT</span><span>RARITY</span><span>SLOT</span>
              </div>
              {cat.items.map(it => (
                <div key={it.name} style={{ display: "grid", gridTemplateColumns: "160px 1fr 80px 80px", padding: "8px 14px", borderBottom: "1px solid #150F09", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: cat.color, fontWeight: 600 }}>{it.name}</span>
                  <span style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.6 }}>{it.effect}</span>
                  <span>{pill(it.rarity, content.items.rarityColors[it.rarity])}</span>
                  <span style={{ fontSize: 10, color: "#4A3A2A", fontFamily: "monospace" }}>{it.slot || "—"}</span>
                </div>
              ))}
            </div>
          ))}

        </div>
      )}

      {tab === "character" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Starting stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "14px 16px" }}>
              <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 10 }}>STARTING STATS</div>
              <div style={{ display: "flex", gap: 16 }}>
                {Object.entries(content.character.startingStats).map(([k, v]) => (
                  <div key={k} style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "'Cinzel', serif", fontSize: 9, color: "#4A3A2A", letterSpacing: "1px", marginBottom: 4 }}>{k}</div>
                    <div style={{ fontFamily: "monospace", fontSize: 22, color: "#C9A352", fontWeight: 700 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "14px 16px" }}>
              <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 10 }}>LEVEL-UP REWARD</div>
              <div style={{ fontFamily: "monospace", fontSize: 24, color: "#C9A352", fontWeight: 700 }}>+{content.character.pointsPerLevel}</div>
              <div style={{ fontSize: 11, color: "#6A5A40", marginTop: 4 }}>stat points to distribute freely on each level-up</div>
            </div>
          </div>

          {/* Core stats */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>CORE STATISTICS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {content.character.stats.map(s => (
                <div key={s.abbr} style={{ background: "#0A0806", border: `1px solid ${s.color}44`, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "64px 160px 1fr", background: `${s.color}14`, borderBottom: `1px solid ${s.color}33`, padding: "10px 16px", alignItems: "center", gap: 12 }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: "'Cinzel', serif", fontSize: 18, color: s.color, fontWeight: 900, lineHeight: 1 }}>{s.abbr}</div>
                      <div style={{ fontSize: 9, color: `${s.color}99`, letterSpacing: "1px", marginTop: 2 }}>{s.icon} {s.name}</div>
                    </div>
                    <div style={{ fontSize: 11, color: "#C0B090" }}>{s.effect}</div>
                    <div style={{ fontFamily: "monospace", fontSize: 10, color: `${s.color}CC`, background: "#050302", padding: "4px 8px", borderRadius: 2 }}>{s.formula}</div>
                  </div>
                  <div style={{ padding: "7px 16px", fontSize: 10, color: "#6A5A40", fontStyle: "italic" }}>{s.note}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Derived stats */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>DERIVED STATS</div>
            <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "130px 1fr", background: "#0E0A06", borderBottom: "1px solid #1C1208", padding: "6px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#4A3A2A" }}>
                <span>STAT</span><span>FORMULA</span>
              </div>
              {content.character.derivedStats.map(d => (
                <div key={d.name} style={{ display: "grid", gridTemplateColumns: "130px 1fr", padding: "8px 14px", borderBottom: "1px solid #150F09", alignItems: "center" }}>
                  <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: d.color, fontWeight: 700 }}>{d.name}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: "#9A8A6A" }}>{d.formula}</span>
                </div>
              ))}
            </div>
          </div>

          {/* XP / level progression */}
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>XP PROGRESSION</div>
            <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "60px 100px 100px 1fr", background: "#0E0A06", borderBottom: "1px solid #1C1208", padding: "6px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#4A3A2A" }}>
                <span>LEVEL</span><span>XP REQUIRED</span><span>+STAT PTS</span><span>NOTE</span>
              </div>
              {content.character.xpThresholds.map(row => (
                <div key={row.level} style={{ display: "grid", gridTemplateColumns: "60px 100px 100px 1fr", padding: "7px 14px", borderBottom: "1px solid #150F09", alignItems: "center", background: row.level === 10 ? "#1A0A0A" : "transparent" }}>
                  <span style={{ fontFamily: "monospace", fontSize: 13, color: row.level === 10 ? "#C9A352" : "#9A8A6A", fontWeight: row.level === 10 ? 700 : 400 }}>{row.level}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 11, color: "#C9A352" }}>{row.xp === 0 ? "—" : row.xp.toLocaleString()}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 11, color: row.points > 0 ? "#3A8A3A" : "#4A3A2A" }}>{row.points > 0 ? `+${row.points}` : "—"}</span>
                  <span style={{ fontSize: 10, color: "#5A4A30", fontStyle: "italic" }}>{row.note}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {tab === "flow" && (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
            {content.phases.map(p => (
              <div key={p.id} onClick={() => setActivePhase(activePhase === p.id ? null : p.id)}
                style={{ background: activePhase === p.id ? `${p.color}22` : "#0C0806", border: `1px solid ${activePhase === p.id ? p.color : "#2C1F13"}`, borderRadius: 3, padding: "10px 14px", cursor: "pointer", transition: "all 0.2s", minWidth: 120, textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{p.icon}</div>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 10, color: activePhase === p.id ? p.color : "#9A8A6A", fontWeight: 600 }}>{p.label}</div>
                {p.ai && <div style={{ marginTop: 4 }}>{pill("AI", "#AA6B2E")}</div>}
              </div>
            ))}
          </div>
          {activePhase && (() => {
            const p = content.phases.find(x => x.id === activePhase);
            return (
              <div style={{ background: `${p.color}12`, border: `1px solid ${p.color}44`, borderRadius: 3, padding: "14px 18px", animation: "fadeIn 0.2s" }}>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: p.color, fontWeight: 700, marginBottom: 8 }}>{p.icon} {p.label}</div>
                <div style={{ fontSize: 13, color: "#C0B090", lineHeight: 1.8, marginBottom: 8 }}>{p.desc}</div>
                {p.ai && <div style={{ fontSize: 11, color: "#AA6B2E" }}>⚡ Calls AI Provider — show loading indicator</div>}
                <div style={{ fontSize: 11, color: "#4A3A2A", marginTop: 6 }}>Next state: <span style={{ color: "#7A6A50", fontFamily: "monospace" }}>{p.next}</span></div>
              </div>
            );
          })()}
          <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:none; } }`}</style>
        </div>
      )}
    </div>
  );
}

function OverviewSection({ content }) {
  return (
    <div>
      <p style={{ fontSize: 14, lineHeight: 1.8, color: "#C0B090", marginBottom: 24 }}>{content.summary}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
        {content.pillars.map(p => (
          <div key={p.label} style={{ background: "#0E0A06", border: "1px solid #2C1F13", borderRadius: 3, padding: "14px 16px" }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: "#C9A352", marginBottom: 6, fontWeight: 600 }}>{p.label}</div>
            <div style={{ fontSize: 12, color: "#9A8A6A", lineHeight: 1.7 }}>{p.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LayersSection({ content }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {content.layers.map((l, i) => (
        <div key={l.name} style={{ background: `${l.color}`, border: `1px solid ${l.border}`, borderRadius: 3, padding: "12px 16px", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginBottom: l.models ? 12 : 0 }}>
            <div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#D4C5A0", fontWeight: 600, marginBottom: 8 }}>
                {["⑦", "⑥", "⑤", "④", "③", "②", "①"][i]} {l.name}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {l.items.map(it => (
                  <span key={it} style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)", color: "#B0A080", padding: "3px 9px", borderRadius: 2, fontSize: 11, fontFamily: "monospace" }}>{it}</span>
                ))}
              </div>
            </div>
            <div style={{ fontSize: 11, color: "#7A6A50", maxWidth: 220, lineHeight: 1.6, fontStyle: "italic" }}>{l.note}</div>
          </div>
          {l.models && (
            <div style={{ borderTop: `1px solid ${l.border}55`, paddingTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
              {l.models.map(m => (
                <div key={m.name} style={{ background: "rgba(0,0,0,0.35)", border: `1px solid ${m.color}44`, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ background: `${m.color}18`, borderBottom: `1px solid ${m.color}33`, padding: "5px 10px", fontFamily: "'Cinzel', serif", fontSize: 10, color: m.color, fontWeight: 700 }}>
                    {m.name}
                  </div>
                  <div style={{ padding: "6px 10px" }}>
                    {m.fields.map(f => (
                      <div key={f.f} style={{ display: "grid", gridTemplateColumns: "100px 60px 1fr", gap: 4, padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                        <span style={{ fontFamily: "monospace", fontSize: 10, color: "#B0C8A0" }}>{f.f}</span>
                        <span style={{ fontFamily: "monospace", fontSize: 9, color: "#607850" }}>{f.t}</span>
                        <span style={{ fontSize: 10, color: "#6A5A40" }}>{f.d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      <div style={{ textAlign: "center", color: "#3A2A1A", fontSize: 20, marginTop: -4 }}>▲ data flows upward · requests flow downward ▼</div>
    </div>
  );
}

function AISection({ content }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {content.calls.map(c => (
        <div key={c.name} style={{ background: "#0A0806", border: `1px solid ${c.color}44`, borderRadius: 3, overflow: "hidden" }}>
          <div style={{ background: `${c.color}18`, borderBottom: `1px solid ${c.color}33`, padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: c.color, fontWeight: 700 }}>{c.name}</div>
            <div style={{ display: "flex", gap: 8 }}>
              {pill(`Trigger: ${c.trigger}`, c.color)}
              {pill(`~${c.tokens} tokens`, "#7B7B3A")}
              {pill(`${c.latency}`, "#3A7B7B")}
            </div>
          </div>
          <div style={{ padding: "12px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 5 }}>INPUT</div>
              <div style={{ fontSize: 12, color: "#9A8A6A", lineHeight: 1.7 }}>{c.input}</div>
            </div>
            <div>
              <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 5 }}>OUTPUT</div>
              <div style={{ fontSize: 12, color: "#9A8A6A", lineHeight: 1.7 }}>{c.output}</div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid #1A1208", padding: "10px 16px" }}>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 6 }}>PROMPT TEMPLATE</div>
            <pre style={{ fontFamily: "monospace", fontSize: 10, color: "#6A7A5A", background: "#060402", border: "1px solid #1A1208", padding: "10px 12px", borderRadius: 2, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{c.prompt}</pre>
          </div>
        </div>
      ))}
    </div>
  );
}

function FlowSection({ content }) {
  const [active, setActive] = useState(null);
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        {content.phases.map(p => (
          <div key={p.id} onClick={() => setActive(active === p.id ? null : p.id)}
            style={{ background: active === p.id ? `${p.color}22` : "#0C0806", border: `1px solid ${active === p.id ? p.color : "#2C1F13"}`, borderRadius: 3, padding: "10px 14px", cursor: "pointer", transition: "all 0.2s", minWidth: 120, textAlign: "center" }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>{p.icon}</div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 10, color: active === p.id ? p.color : "#9A8A6A", fontWeight: 600 }}>{p.label}</div>
            {p.ai && <div style={{ marginTop: 4 }}>{pill("AI", "#AA6B2E")}</div>}
          </div>
        ))}
      </div>
      {active && (() => {
        const p = content.phases.find(x => x.id === active);
        return (
          <div style={{ background: `${p.color}12`, border: `1px solid ${p.color}44`, borderRadius: 3, padding: "14px 18px", animation: "fadeIn 0.2s" }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: p.color, fontWeight: 700, marginBottom: 8 }}>{p.icon} {p.label}</div>
            <div style={{ fontSize: 13, color: "#C0B090", lineHeight: 1.8, marginBottom: 8 }}>{p.desc}</div>
            {p.ai && <div style={{ fontSize: 11, color: "#AA6B2E" }}>⚡ Calls Claude API — show loading indicator</div>}
            <div style={{ fontSize: 11, color: "#4A3A2A", marginTop: 6 }}>Next state: <span style={{ color: "#7A6A50", fontFamily: "monospace" }}>{p.next}</span></div>
          </div>
        );
      })()}
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:none; } }`}</style>
    </div>
  );
}

function CombatSection({ content }) {
  return (
    <div>
      <div style={{ background: "#0A0604", border: "1px solid #2A1414", borderRadius: 3, padding: "14px 18px", marginBottom: 16 }}>
        <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#5A2A2A", marginBottom: 8 }}>CORE FORMULAS</div>
        <pre style={{ fontFamily: "monospace", fontSize: 12, color: "#C0A080", lineHeight: 1.8 }}>{content.formula}</pre>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        {content.rules.map(r => (
          <div key={r.label} style={{ background: "#0C0706", border: "1px solid #2A1A14", borderRadius: 3, padding: "10px 14px" }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#B05050", fontWeight: 600, marginBottom: 5 }}>{r.label}</div>
            <div style={{ fontSize: 12, color: "#9A8A6A", lineHeight: 1.7 }}>{r.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StateSection({ content }) {
  return (
    <div>
      <p style={{ fontSize: 13, color: "#9A8A6A", lineHeight: 1.8, marginBottom: 16 }}>{content.strategy}</p>
      <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "160px 140px 1fr", background: "#0E0A06", borderBottom: "1px solid #2C1F13", padding: "8px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "2px", color: "#4A3A2A" }}>
          <span>STATE KEY</span><span>TYPE</span><span>DESCRIPTION</span>
        </div>
        {content.stores.map(s => (
          <div key={s.name} style={{ display: "grid", gridTemplateColumns: "160px 140px 1fr", gap: 8, padding: "8px 14px", borderBottom: "1px solid #150F09", alignItems: "start" }}>
            <span style={{ fontFamily: "monospace", fontSize: 11, color: "#A0C0A0" }}>{s.name}</span>
            <span style={{ fontFamily: "monospace", fontSize: 10, color: "#607050" }}>{s.type}</span>
            <span style={{ fontSize: 11, color: "#7A6A50", lineHeight: 1.6 }}>{s.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExtensionsSection({ content }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {content.phases.map(p => (
        <div key={p.label} style={{ background: p.color, border: `1px solid ${p.border}`, borderRadius: 3, padding: "14px 16px" }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: p.border, fontWeight: 700, marginBottom: 10 }}>{p.label}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {p.items.map(it => (
              <div key={it} style={{ background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.06)", color: "#C0B090", padding: "5px 12px", borderRadius: 2, fontSize: 11, lineHeight: 1.5 }}>
                {it}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RisksSection({ content }) {
  const sev = { High: "#C0392B", Medium: "#C9A352", Low: "#3A8A3A" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {content.items.map(r => (
        <div key={r.risk} style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "12px 16px", display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "start" }}>
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#C0B090", fontWeight: 600, marginBottom: 6 }}>{r.risk}</div>
            <div style={{ fontSize: 12, color: "#7A6A50", lineHeight: 1.7 }}>↳ {r.mitigation}</div>
          </div>
          <div>{pill(r.severity, sev[r.severity])}</div>
        </div>
      ))}
    </div>
  );
}

const fmt = (n) => n >= 1000000 ? `$${(n / 1000000).toFixed(2)}M` : n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toFixed(2)}`;
const fmtN = (n) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;

function MonetizationSection({ content }) {
  const d = content.projectionDefaults;
  const [tab, setTab] = useState("tiers");
  const milestones = content.milestones.map(p => {
    const subUsers   = Math.round(p * (d.subConversion / 100));
    const paidUsers  = Math.round(p * (d.paidConversion / 100));
    const freeUsers  = p - subUsers - paidUsers;
    const subRevenue = subUsers * d.subscriptionPrice;
    const apiCost    = subUsers * d.runsPerSubPerMonth * d.apiCostPerRun;
    const adRevenue  = (freeUsers * d.adsPerSession * d.sessionsPerMonth / 1000) * d.adRpm;
    const gross      = subRevenue + adRevenue;
    const net        = gross - apiCost;
    return { players: p, subUsers, paidUsers, freeUsers, subRevenue, adRevenue, apiCost, gross, net };
  });

  const tabs = [
    { id: "tiers",       label: "Tiers" },
    { id: "ads",         label: "Ads" },
    { id: "projection",  label: "Projection" },
    { id: "comparables", label: "Comparables" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: 2, borderBottom: "1px solid #2C1F13", marginBottom: 20 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab === t.id ? "#1A1208" : "transparent",
            border: "1px solid " + (tab === t.id ? "#C9A35266" : "transparent"),
            borderBottom: tab === t.id ? "1px solid #1A1208" : "1px solid transparent",
            marginBottom: -1,
            color: tab === t.id ? "#C9A352" : "#4A3A2A",
            fontFamily: "'Cinzel', serif",
            fontSize: 11,
            padding: "7px 18px",
            borderRadius: "3px 3px 0 0",
            cursor: "pointer",
            letterSpacing: "0.05em",
            transition: "color 0.15s",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tiers */}
      {tab === "tiers" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {content.tiers.map(t => (
            <div key={t.name} style={{ background: "#0A0806", border: `1px solid ${t.color}44`, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ background: `${t.color}18`, borderBottom: `1px solid ${t.color}33`, padding: "10px 16px" }}>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: t.color, fontWeight: 700, marginBottom: 4 }}>{t.name} Tier</div>
                <div style={{ fontFamily: "monospace", fontSize: 12, color: "#E8D080" }}>{t.price}</div>
                <div style={{ fontSize: 10, color: "#4A3A2A", marginTop: 3, fontStyle: "italic" }}>API: {t.apiSource}</div>
              </div>
              <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
                {t.features.map(f => (
                  <div key={f.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: f.included ? "#B0C8A0" : "#4A3A2A" }}>
                    <span style={{ color: f.included ? "#3A8A3A" : "#5A2A2A", fontSize: 13, flexShrink: 0 }}>{f.included ? "✓" : "✗"}</span>
                    {f.label}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ads */}
      {tab === "ads" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>AD PLACEMENTS</div>
            <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "130px 1fr 160px 120px", background: "#0E0A06", borderBottom: "1px solid #2C1F13", padding: "7px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "2px", color: "#4A3A2A" }}>
                <span>PLACEMENT</span><span>TRIGGER</span><span>FORMAT</span><span>GATE</span>
              </div>
              {content.adPlacements.map(a => (
                <div key={a.placement} style={{ display: "grid", gridTemplateColumns: "130px 1fr 160px 120px", gap: 8, padding: "9px 14px", borderBottom: "1px solid #150F09", alignItems: "start" }}>
                  <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#C9A352" }}>{a.placement}</span>
                  <span style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.6 }}>{a.trigger}</span>
                  <span style={{ fontSize: 11, color: "#7A6A50" }}>{a.format}</span>
                  <span style={{ fontSize: 11, color: "#7B5A1A" }}>{a.gate}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>UPGRADE PROMPT MOMENTS</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
              {content.upgradeMoments.map(u => (
                <div key={u.moment} style={{ background: "#0A0806", border: "1px solid #3A2A0A", borderRadius: 3, padding: "10px 14px" }}>
                  <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#C9A352", fontWeight: 600, marginBottom: 5 }}>{u.moment}</div>
                  <div style={{ fontSize: 11, color: "#7A6A50", lineHeight: 1.6 }}>↳ {u.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Projection */}
      {tab === "projection" && (
        <div>
          <div style={{ fontSize: 10, color: "#4A3A2A", fontStyle: "italic", marginBottom: 12 }}>
            Assumes {d.subConversion}% subscription · {d.paidConversion}% one-time paid · ${d.subscriptionPrice}/mo sub · ${d.apiCostPerRun}/run API cost · {d.runsPerSubPerMonth} runs/sub/mo · ${d.adRpm} RPM ads
          </div>
          <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "80px 70px 60px 60px 90px 80px 90px 90px 100px", background: "#0E0A06", borderBottom: "1px solid #2C1F13", padding: "8px 16px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1px", color: "#4A3A2A" }}>
              <span>PLAYERS</span><span>SUB</span><span>PAID</span><span>FREE</span><span>SUB REV</span><span>AD REV</span><span>API COST</span><span>GROSS</span><span>NET / MO</span>
            </div>
            {milestones.map(m => (
              <div key={m.players} style={{ display: "grid", gridTemplateColumns: "80px 70px 60px 60px 90px 80px 90px 90px 100px", padding: "10px 16px", borderBottom: "1px solid #150F09", alignItems: "center" }}>
                <span style={{ fontFamily: "monospace", fontSize: 12, color: "#C9A352", fontWeight: 700 }}>{fmtN(m.players)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#7B2E7B" }}>{fmtN(m.subUsers)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#9A8A6A" }}>{fmtN(m.paidUsers)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#6A5A40" }}>{fmtN(m.freeUsers)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#9A8A6A" }}>{fmt(m.subRevenue)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#7A6A50" }}>{fmt(m.adRevenue)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#8B1A1A" }}>−{fmt(m.apiCost)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: "#C9A352" }}>{fmt(m.gross)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 13, color: m.net >= 0 ? "#E8D080" : "#C0392B", fontWeight: 700 }}>{m.net >= 0 ? fmt(m.net) : `−${fmt(Math.abs(m.net))}`}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comparables */}
      {tab === "comparables" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

          {/* This Game reference card */}
          {(() => {
            const tg = content.thisGame;
            return (
              <div style={{ background: "#0E0C02", border: "2px solid #C9A352", borderRadius: 3, padding: "14px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "'Cinzel Decorative', serif", fontSize: 13, color: "#C9A352", fontWeight: 700 }}>{tg.name}</span>
                  {pill(tg.genre, "#C9A352")}
                  {tg.subGenres.map(g => pill(g, "#7B4AAA"))}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                  {tg.tags.map(t => (
                    <span key={t} style={{ background: "#1A1208", border: "1px solid #3A2A0A", color: "#7A6A50", padding: "2px 8px", borderRadius: 2, fontSize: 10, fontFamily: "monospace" }}>{t}</span>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: "#E8D080", lineHeight: 1.7 }}>
                  ✦ {tg.marketGap}
                </div>
              </div>
            );
          })()}

          {content.comparables.map(c => (
            <div key={c.category} style={{ background: "#0A0806", border: `1px solid ${c.color}44`, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ background: `${c.color}18`, borderBottom: `1px solid ${c.color}33`, padding: "8px 14px" }}>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: c.color, fontWeight: 700 }}>{c.category}</div>
              </div>

              {/* Per-game stats table */}
              <div style={{ borderBottom: `1px solid ${c.color}22` }}>
                <div style={{ display: "grid", gridTemplateColumns: "150px 120px 150px 1fr 140px 170px", background: "#080604", padding: "6px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#3A2A1A" }}>
                  <span>GAME</span><span>PEAK</span><span>TOTAL USERS</span><span>AVG / MONTH</span><span>GENRE</span><span>PAY MODEL</span>
                </div>
                {c.games.map(g => {
                  const genreColors = {
                    "Bullet Hell Shooter":    "#C0392B",
                    "ARPG":                   "#2E7BAE",
                    "Idle / Text Adventure":  "#7B5A1A",
                    "Strategy / 4X":          "#3A8A3A",
                    "Narrative RPG":          "#7B4AAA",
                    "Interactive Fiction":    "#5A2E7B",
                    "AI Interactive Fiction": "#AA6B2E",
                    "AI Social Roleplay":     "#C0392B",
                    "AI Character Roleplay":  "#8B1A6B",
                    "AI Party Survival RPG":  "#1A7B5A",
                    "AI Story / Fiction RPG": "#2E5A7B",
                    "AI Social Narrative RPG":"#5A2E7B",
                    "AI Open-World Text RPG": "#7B3A2E",
                  };
                  const genreColor = genreColors[g.genre] || "#4A3A2A";
                  return (
                    <div key={g.name} style={{ display: "grid", gridTemplateColumns: "150px 120px 150px 1fr 140px 170px", padding: "7px 14px", borderTop: "1px solid #150F09", alignItems: "center" }}>
                      <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: c.color, fontWeight: 600 }}>{g.name}</span>
                      <span style={{ fontFamily: "monospace", fontSize: 11, color: "#C9A352" }}>{g.peak}</span>
                      <span style={{ fontFamily: "monospace", fontSize: 11, color: "#9A8A6A" }}>{g.total}</span>
                      <span style={{ fontFamily: "monospace", fontSize: 11, color: "#6A5A40" }}>{g.avgMonthly}</span>
                      <span>{g.genre ? pill(g.genre, genreColor) : null}</span>
                      <span style={{ fontSize: 10, color: "#7A6A50", fontStyle: "italic" }}>{g.payModel}</span>
                    </div>
                  );
                })}
              </div>

              {/* Strategies */}
              <div style={{ padding: "10px 14px", display: "flex", gap: 16, flexWrap: "wrap" }}>
                {c.strategies.map(s => (
                  <div key={s} style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.6, display: "flex", gap: 6 }}>
                    <span style={{ color: c.color, flexShrink: 0 }}>–</span>{s}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={{ background: "#0E0A02", border: "1px solid #C9A35233", borderRadius: 3, padding: "12px 16px", fontSize: 12, color: "#C0B090", lineHeight: 1.8 }}>
            <span style={{ fontFamily: "'Cinzel', serif", color: "#C9A352", fontWeight: 700 }}>Key Takeaway — </span>{content.keyTakeaway}
          </div>
        </div>
      )}

    </div>
  );
}

function MarketingSection({ content }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* AI hook callout */}
      <div style={{ background: "#0E0A02", border: "1px solid #2E7BAE44", borderRadius: 3, padding: "12px 16px", fontSize: 12, color: "#C0B090", lineHeight: 1.8 }}>
        <span style={{ fontFamily: "'Cinzel', serif", color: "#2E7BAE", fontWeight: 700 }}>Key Hook — </span>{content.hook}
      </div>

      {/* Organic channels */}
      <div>
        <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>ORGANIC CHANNELS</div>
        <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "160px 1fr 70px 70px", background: "#0E0A06", borderBottom: "1px solid #2C1F13", padding: "7px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#4A3A2A" }}>
            <span>CHANNEL</span><span>DETAIL</span><span>EFFORT</span><span>COST</span>
          </div>
          {content.organic.map(o => (
            <div key={o.channel} style={{ display: "grid", gridTemplateColumns: "160px 1fr 70px 70px", gap: 8, padding: "9px 14px", borderBottom: "1px solid #150F09", alignItems: "start" }}>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#2E7BAE", fontWeight: 600 }}>{o.channel}</span>
              <span style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.6 }}>{o.detail}</span>
              <span style={{ fontSize: 11, color: "#7A6A50" }}>{o.effort}</span>
              <span style={{ fontSize: 11, color: "#3A8A3A", fontWeight: 600 }}>{o.cost}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Paid acquisition */}
      <div>
        <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>PAID ACQUISITION</div>
        <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "160px 1fr 110px 130px", background: "#0E0A06", borderBottom: "1px solid #2C1F13", padding: "7px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#4A3A2A" }}>
            <span>CHANNEL</span><span>TARGETING</span><span>CPC / CPM</span><span>MONTHLY BUDGET</span>
          </div>
          {content.paid.map(p => (
            <div key={p.channel} style={{ display: "grid", gridTemplateColumns: "160px 1fr 110px 130px", gap: 8, padding: "9px 14px", borderBottom: "1px solid #150F09", alignItems: "start" }}>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#C9A352", fontWeight: 600 }}>{p.channel}</span>
              <span style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.6 }}>{p.targeting}</span>
              <span style={{ fontFamily: "monospace", fontSize: 11, color: "#7A6A50" }}>{p.cpc}</span>
              <span style={{ fontFamily: "monospace", fontSize: 11, color: "#C9A352" }}>{p.budget}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Influencers */}
      <div>
        <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>INFLUENCER / CREATOR</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {content.influencers.map(inf => (
            <div key={inf.tier} style={{ background: "#0A0806", border: `1px solid ${inf.roi === "Best" ? "#3A8A3A44" : inf.roi === "Good" ? "#C9A35244" : "#8B1A1A44"}`, borderRadius: 3, padding: "12px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: inf.roi === "Best" ? "#3A8A3A" : inf.roi === "Good" ? "#C9A352" : "#8B1A1A", fontWeight: 700 }}>{inf.tier}</span>
                {pill(inf.roi, inf.roi === "Best" ? "#3A8A3A" : inf.roi === "Good" ? "#C9A352" : "#8B1A1A")}
              </div>
              <div style={{ fontSize: 10, color: "#4A3A2A", marginBottom: 4 }}>{inf.range}</div>
              <div style={{ fontSize: 11, color: "#9A8A6A", marginBottom: 6 }}>{inf.audience}</div>
              <div style={{ fontFamily: "monospace", fontSize: 11, color: "#C9A352" }}>{inf.cost}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 8, fontSize: 11, color: "#7A6A50", fontStyle: "italic" }}>
          ↳ Best ROI: micro-influencers in the roguelike/indie niche. Offer free paid-tier access in exchange for a video.
        </div>
      </div>

      {/* Retention */}
      <div>
        <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>RETENTION (low cost, high return)</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {content.retention.map(r => (
            <div key={r.tactic} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0A0806", border: "1px solid #1C1208", borderRadius: 3, padding: "8px 14px" }}>
              <span style={{ fontSize: 11, color: "#9A8A6A" }}>{r.tactic}</span>
              <span style={{ fontFamily: "monospace", fontSize: 11, color: "#3A8A3A", fontWeight: 600 }}>{r.cost}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Launch plan */}
      <div>
        <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>RECOMMENDED LAUNCH BUDGET</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {content.launchPlan.map((lp, i) => (
            <div key={lp.phase} style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "12px 14px" }}>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 10, color: "#4A3A2A", marginBottom: 4 }}>PHASE {i + 1}</div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: "#C9A352", fontWeight: 700, marginBottom: 8 }}>{lp.phase}</div>
              <div style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.6, marginBottom: 8 }}>{lp.focus}</div>
              <div style={{ fontFamily: "monospace", fontSize: 13, color: "#E8D080", fontWeight: 700 }}>{lp.budget}</div>
            </div>
          ))}
        </div>
      </div>

      {/* SEO */}
      <div>
        <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#4A3A2A", marginBottom: 8 }}>SEO</div>
        <div style={{ background: "#0E0A02", border: "1px solid #8B1A1A44", borderRadius: 3, padding: "10px 14px", fontSize: 11, color: "#9A6A6A", lineHeight: 1.7, marginBottom: 10 }}>
          ⚠ {content.seo.warning}
        </div>

        <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, overflow: "hidden", marginBottom: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "130px 1fr 180px 110px", background: "#0E0A06", borderBottom: "1px solid #2C1F13", padding: "7px 14px", fontFamily: "'Cinzel', serif", fontSize: 9, letterSpacing: "1.5px", color: "#4A3A2A" }}>
            <span>TACTIC</span><span>DETAIL</span><span>COST</span><span>ROI</span>
          </div>
          {content.seo.works.map(s => (
            <div key={s.tactic} style={{ display: "grid", gridTemplateColumns: "130px 1fr 180px 110px", gap: 8, padding: "9px 14px", borderBottom: "1px solid #150F09", alignItems: "start" }}>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 11, color: "#2E7BAE", fontWeight: 600 }}>{s.tactic}</span>
              <span style={{ fontSize: 11, color: "#9A8A6A", lineHeight: 1.6 }}>{s.detail}</span>
              <span style={{ fontFamily: "monospace", fontSize: 10, color: "#7A6A50" }}>{s.cost}</span>
              <span style={{ fontSize: 11, color: "#3A8A3A", fontWeight: 600 }}>{s.roi}</span>
            </div>
          ))}
        </div>

        <div style={{ background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "10px 14px", marginBottom: 10 }}>
          <div style={{ fontSize: 9, letterSpacing: "2px", fontFamily: "'Cinzel', serif", color: "#5A2A2A", marginBottom: 8 }}>DOESN'T WORK</div>
          {content.seo.doesntWork.map(d => (
            <div key={d} style={{ fontSize: 11, color: "#6A4A4A", lineHeight: 1.7, display: "flex", gap: 6 }}>
              <span style={{ color: "#8B1A1A" }}>✗</span>{d}
            </div>
          ))}
        </div>

        <div style={{ fontSize: 11, color: "#7A6A50", fontStyle: "italic", lineHeight: 1.7 }}>
          ⏱ {content.seo.timeline}
        </div>
      </div>

    </div>
  );
}

function PrototypeSection({ content }) {
  const [tab, setTab] = useState("roadmap");
  const tabs = [{ id: "roadmap", label: "Day-by-Day" }, { id: "approaches", label: "Approaches" }, { id: "demo", label: "Demo Script" }];
  const verdictColor = { best: "#3A8A3A", good: "#2E7BAE", fast: "#C9A352", skip: "#5A2A2A" };
  const verdictLabel = { best: "Recommended", good: "Good", fast: "Quick Start", skip: "Skip" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: 2, borderBottom: "1px solid #2C1F13", marginBottom: 20 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab === t.id ? "#1A1208" : "transparent",
            border: "1px solid " + (tab === t.id ? "#3A8A3A66" : "transparent"),
            borderBottom: tab === t.id ? "1px solid #1A1208" : "1px solid transparent",
            marginBottom: -1,
            color: tab === t.id ? "#3A8A3A" : "#4A3A2A",
            fontFamily: "'Cinzel', serif", fontSize: 11, padding: "7px 18px",
            borderRadius: "3px 3px 0 0", cursor: "pointer", letterSpacing: "0.05em", transition: "color 0.15s",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Approaches */}
      {tab === "approaches" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {content.approaches.map(a => (
            <div key={a.label} style={{ background: "#0A0806", border: `1px solid ${verdictColor[a.verdict]}44`, borderRadius: 3, padding: "12px 16px", display: "grid", gridTemplateColumns: "1fr 80px 100px 120px", gap: 12, alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: verdictColor[a.verdict], fontWeight: 700, marginBottom: 5 }}>{a.label}</div>
                <div style={{ fontSize: 11, color: "#7A6A50", lineHeight: 1.6 }}>{a.note}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "#4A3A2A", fontFamily: "'Cinzel', serif", letterSpacing: "1px", marginBottom: 3 }}>TIME</div>
                <div style={{ fontFamily: "monospace", fontSize: 11, color: "#C9A352" }}>{a.time}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 9, color: "#4A3A2A", fontFamily: "'Cinzel', serif", letterSpacing: "1px", marginBottom: 3 }}>CONVINCING</div>
                <div style={{ fontFamily: "monospace", fontSize: 11, color: "#9A8A6A" }}>{a.convincing}</div>
              </div>
              <div style={{ textAlign: "center" }}>{pill(verdictLabel[a.verdict], verdictColor[a.verdict])}</div>
            </div>
          ))}
        </div>
      )}

      {/* Day-by-day roadmap */}
      {tab === "roadmap" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {content.days.map((d, i) => (
            <div key={d.day} style={{ background: d.color, border: `1px solid ${d.border}`, borderRadius: 3, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "90px 1fr", borderBottom: `1px solid ${d.border}55` }}>
                <div style={{ padding: "10px 14px", borderRight: `1px solid ${d.border}55`, textAlign: "center" }}>
                  <div style={{ fontFamily: "'Cinzel', serif", fontSize: 18, color: d.border, fontWeight: 900 }}>{d.day}</div>
                </div>
                <div style={{ padding: "10px 16px" }}>
                  <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: "#D4C5A0", fontWeight: 700 }}>{d.label}</div>
                  <div style={{ fontSize: 10, color: d.border, marginTop: 3, fontStyle: "italic" }}>Deliverable: {d.deliverable}</div>
                </div>
              </div>
              <div style={{ padding: "10px 16px 12px 16px", display: "flex", flexDirection: "column", gap: 5 }}>
                {d.tasks.map((t, ti) => (
                  <div key={ti} style={{ display: "flex", gap: 8, fontSize: 11, color: "#9A8A6A", lineHeight: 1.6 }}>
                    <span style={{ color: d.border, flexShrink: 0, fontFamily: "monospace" }}>{ti + 1}.</span>{t}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Demo script */}
      {tab === "demo" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 11, color: "#7A6A50", fontStyle: "italic", marginBottom: 4 }}>
            Target: 60–90 second screen recording. Show the AI generating content live — no cuts, no faking.
          </div>
          {content.demoScript.map((s, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "90px 1fr", gap: 12, background: "#0A0806", border: "1px solid #2C1F13", borderRadius: 3, padding: "10px 16px", alignItems: "center" }}>
              <span style={{ fontFamily: "monospace", fontSize: 12, color: "#3A8A3A", fontWeight: 700 }}>{s.beat}</span>
              <span style={{ fontSize: 12, color: "#C0B090", lineHeight: 1.7 }}>{s.action}</span>
            </div>
          ))}
          <div style={{ marginTop: 6, background: "#0E0A02", border: "1px solid #3A8A3A33", borderRadius: 3, padding: "10px 14px", fontSize: 11, color: "#3A8A3A", lineHeight: 1.7 }}>
            ✦ Post the recording to Reddit (r/roguelikes, r/artificial), TikTok, and itch.io on the same day. The AI generation moment is the hook — let it speak for itself.
          </div>
        </div>
      )}

    </div>
  );
}

function renderContent(section) {
  const c = section.content;
  switch (c.type) {
    case "overview": return <OverviewSection content={c} />;
    case "gamedesign": return <GameDesignSection content={c} />;
    case "layers": return <LayersSection content={c} />;
    case "ai": return <AISection content={c} />;
    case "combat": return <CombatSection content={c} />;
    case "state": return <StateSection content={c} />;
    case "extensions": return <ExtensionsSection content={c} />;
    case "risks": return <RisksSection content={c} />;
    case "monetization": return <MonetizationSection content={c} />;
    case "marketing": return <MarketingSection content={c} />;
    case "prototype": return <PrototypeSection content={c} />;
    default: return null;
  }
}

export default function Architecture() {
  const [active, setActive] = useState("overview");
  const current = SECTIONS.find(s => s.id === active);

  return (
    <div style={{ minHeight: "100vh", background: "#050302", fontFamily: "'IM Fell English', serif", color: "#D4C5A0", display: "flex" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Cinzel+Decorative:wght@400;700&family=IM+Fell+English:ital@0;1&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: #2C1F13; border-radius: 2px; }
        button { cursor: pointer; border: none; outline: none; font-family: inherit; }
      `}</style>

      {/* Sidebar */}
      <div style={{ width: 220, background: "#080604", borderRight: "1px solid #1C1208", flexShrink: 0, display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <div style={{ padding: "20px 16px 14px", borderBottom: "1px solid #1C1208" }}>
          <div style={{ fontFamily: "'Cinzel Decorative', serif", fontSize: 10, color: "#C9A352", letterSpacing: "0.1em", marginBottom: 2 }}>ARCHITECTURE</div>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 13, color: "#E8D0A0", fontWeight: 700 }}>AI Roguelike</div>
          <div style={{ fontSize: 10, color: "#4A3A2A", marginTop: 4 }}>Software Design Plan</div>
        </div>
        <nav style={{ padding: "10px 8px", flex: 1 }}>
          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => setActive(s.id)}
              style={{
                width: "100%", textAlign: "left", padding: "9px 12px", borderRadius: 2, marginBottom: 2,
                background: active === s.id ? `${s.color}18` : "transparent",
                border: `1px solid ${active === s.id ? s.color + "44" : "transparent"}`,
                color: active === s.id ? s.color : "#6A5A40",
                display: "flex", alignItems: "center", gap: 8, transition: "all 0.15s"
              }}>
              <span style={{ fontSize: 14, opacity: 0.8 }}>{s.icon}</span>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 10, fontWeight: 600 }}>{s.title}</span>
            </button>
          ))}
        </nav>
        <div style={{ padding: "12px 16px", borderTop: "1px solid #1C1208", fontSize: 9, color: "#2A1E12", letterSpacing: "1px", fontFamily: "'Cinzel', serif" }}>
          CLAUDE SONNET 4 · REACT · NO BACKEND
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, overflowY: "auto", padding: "32px 36px" }}>
        <div style={{ maxWidth: 900 }}>
          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 22, color: current.color }}>{current.icon}</span>
              <h1 style={{ fontFamily: "'Cinzel', serif", fontSize: 22, color: current.color, fontWeight: 700 }}>{current.title}</h1>
            </div>
            <div style={{ height: 1, background: `linear-gradient(90deg, ${current.color}66, transparent)` }} />
          </div>

          {/* Content */}
          {renderContent(current)}

          {/* Footer nav */}
          <div style={{ marginTop: 40, display: "flex", justifyContent: "space-between" }}>
            {SECTIONS.findIndex(s => s.id === active) > 0 && (() => {
              const prev = SECTIONS[SECTIONS.findIndex(s => s.id === active) - 1];
              return (
                <button onClick={() => setActive(prev.id)}
                  style={{ background: "transparent", border: "1px solid #2C1F13", color: "#6A5A40", padding: "8px 16px", borderRadius: 2, fontSize: 11, fontFamily: "'Cinzel', serif", cursor: "pointer" }}>
                  ← {prev.title}
                </button>
              );
            })()}
            <div />
            {SECTIONS.findIndex(s => s.id === active) < SECTIONS.length - 1 && (() => {
              const next = SECTIONS[SECTIONS.findIndex(s => s.id === active) + 1];
              return (
                <button onClick={() => setActive(next.id)}
                  style={{ background: `${next.color}18`, border: `1px solid ${next.color}44`, color: next.color, padding: "8px 16px", borderRadius: 2, fontSize: 11, fontFamily: "'Cinzel', serif", cursor: "pointer" }}>
                  {next.title} →
                </button>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
