/**
 * 衝突検出を管理するシステムクラス（最適化版）
 */

import { isColliding } from '../utils/collisionUtils';
import type { Player, Enemy, Bullet } from '../types';

export class CollisionSystem {
  // 衝突検出と処理
  public static processCollisions(
    player: Player,
    bullets: Bullet[],
    enemies: Enemy[],
    currentScore: number,
    currentHp: number
  ): {
    remainingBullets: Bullet[],
    remainingEnemies: Enemy[],
    newScore: number,
    newHp: number,
    shouldGameOver: boolean
  } {
    // 弾と敵の衝突を処理
    const collidedBullets: Bullet[] = [];
    const collidedEnemies: Enemy[] = [];
    let scoreIncrease = 0;

    for (const bullet of bullets) {
      if (bullet.owner === 'player') {
        for (const enemy of enemies) {
          if (isColliding(bullet, enemy)) {
            if (!collidedBullets.includes(bullet)) {
              collidedBullets.push(bullet);
            }
            if (!collidedEnemies.includes(enemy)) {
              collidedEnemies.push(enemy);
              scoreIncrease += 100;
            }
          }
        }
      }
    }

    const filteredBullets = bullets.filter(bullet => !collidedBullets.includes(bullet));
    const filteredEnemies = enemies.filter(enemy => !collidedEnemies.includes(enemy));
    const newScore = currentScore + scoreIncrease;

    // プレイヤーと敵の衝突を処理
    const playerCollidedEnemies: Enemy[] = [];
    let hpDamage = 0;

    for (const enemy of filteredEnemies) {
      if (isColliding(player, enemy)) {
        playerCollidedEnemies.push(enemy);
        hpDamage++;
      }
    }

    const finalEnemies = filteredEnemies.filter(enemy => !playerCollidedEnemies.includes(enemy));
    const newHp = currentHp - hpDamage;
    const shouldGameOver = newHp <= 0;

    return {
      remainingBullets: filteredBullets,
      remainingEnemies: finalEnemies,
      newScore,
      newHp,
      shouldGameOver
    };
  }
}