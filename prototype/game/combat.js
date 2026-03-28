// ═══════════════════════════════════════════════════════════════
// COMBAT LOGIC
// ═══════════════════════════════════════════════════════════════

export function calculateDamage(attacker, defender, isPlayer) {
  const baseAtk = isPlayer ? attacker.atk : attacker.atk;
  const defense = isPlayer ? defender.def : defender.def;
  const variance = Math.floor(Math.random() * 9) - 4;
  const baseDamage = Math.max(1, baseAtk - defense + variance);
  
  const isCrit = Math.random() < 0.15;
  const finalDamage = isCrit ? Math.floor(baseDamage * 1.8) : baseDamage;
  
  return { damage: finalDamage, isCrit };
}

export function processPlayerAttack(player, enemy) {
  const { damage, isCrit } = calculateDamage(player, enemy, true);
  const newEnemyHp = Math.max(0, enemy.hp - damage);
  
  const logs = [{
    type: 'player_damage',
    text: `You ${isCrit ? 'CRIT ' : ''}deal ${damage} damage!`
  }];
  
  const enemyDefeated = newEnemyHp <= 0;
  
  if (enemyDefeated) {
    logs.push({
      type: 'victory',
      text: `${enemy.name} defeated! +${enemy.xp} XP, +${enemy.gold}g`
    });
  }
  
  return {
    enemy: { ...enemy, hp: newEnemyHp },
    logs,
    enemyDefeated,
  };
}

export function processEnemyAttack(player, enemy) {
  const { damage, isCrit } = calculateDamage(enemy, player, false);
  const newPlayerHp = Math.max(0, player.hp - damage);
  
  const logs = [{
    type: 'damage',
    text: `${enemy.name} deals ${damage} damage!`
  }];
  
  const playerDefeated = newPlayerHp <= 0;
  
  if (playerDefeated) {
    logs.push({
      type: 'death',
      text: 'You have fallen...'
    });
  }
  
  return {
    player: { ...player, hp: newPlayerHp },
    logs,
    playerDefeated,
  };
}
