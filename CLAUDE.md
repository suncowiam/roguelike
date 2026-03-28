# AI Roguelike - "Descend"

A browser-based AI-powered cinematic roguelike game.

## Project Overview

- **Name**: Descend
- **Type**: Roguelike game with AI-generated content
- **Tech Stack**: React 18, Vite, single-file components, localStorage
- **Core Feature**: AI (Claude) generates story arcs, NPCs, enemies, and dialogue dynamically

## Project Structure

```
roguelike/
├── index.html              # Entry point
├── main.jsx               # React root mount
├── architecture.jsx       # Design document UI (11 interactive sections)
├── dungeon-login-design.jsx # UI prototype (login, saves, floor view)
├── package.json           # Dependencies
├── vite.config.js         # Vite + React config
└── CLAUDE.md             # This file
```

## Key Concepts

### Game Mechanics
- **10-floor dungeon** mapped to 3-act structure (Act I: floors 1-2, Act II: floors 3-7, Act III: floors 8-10)
- **Turn-based combat** with damage formula: `max(1, ATK - DEF + rand(-4, +4))`, 15% crit chance
- **AI generates**: Story arcs, villain backstories, floor content, NPC dialogue
- **Player progression**: Leveling, XP thresholds (100, 250, 450...), inventory

### Architecture
- Single-file React components
- All state via `useState` hooks (no Redux/Zustand)
- State is serializable for save/load
- Firebase integration planned for cloud saves

## Running the Project

```bash
npm install
npm run dev
```

## File Conventions

- **JSX files**: Single-file React components with inline styles
- **Styling**: Inline styles with color palette (dark fantasy aesthetic)
- **Fonts**: Cinzel (serif headings), IM Fell English (body text)
- **Color palette**: Gold (#C9A352), dark browns, muted reds for enemies

## Design System

### Colors
- Primary: `#C9A352` (gold)
- Background: `#050302` (near black)
- Cards: `#0E0906` to `#150C07`
- Borders: `#2C1F13`
- Text: `#D4C5A0` (light), `#9A8A6A` (muted), `#4A3A2A` (dim)

### Fonts
```css
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=IM+Fell+English:ital@0;1&display=swap');
```

## Important Context

- The `architecture.jsx` file contains the full design specification — reference it when implementing features
- The `dungeon-login-design.jsx` shows the UI flow from login → saves → title → floor view
- AI integration uses Anthropic Claude API (not implemented yet)
- Save system uses localStorage currently; Firebase planned

## Working with This Project

1. Read `architecture.jsx` for design details before implementing game features
2. Check `dungeon-login-design.jsx` for UI patterns and component structure
3. AI prompts are defined in architecture.jsx's SECTIONS data — update them to refine AI behavior
4. Combat formulas are in the CombatSection — balance adjustments go there

## Directory Structure
- prototype
  - All prototyping work should be done under this directory

## Development Preferences
- General development
  - Modularize the development as much as possible to keep core concepts in their own module
  - Ensure new functions are created for core functionality.  Do not group multiple functionalities into the same function.
  - Make the code human readable.
- When requested to prototype
  - You can be creative and create all the changes you feel you need to create the prototype
- When requested to make a change
  - Make **small, incremental changes** for specific requests
  - Avoid large refactors unless explicitly asked by the user
  - Focus on targeted fixes rather than comprehensive restructuring
