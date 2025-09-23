/**
 * 衝突検出を管理するシステムクラス（ECSへの第一歩）
 */

import { isColliding } from '../utils/collisionUtils';
import type { Player, Enemy, Bullet } from '../types';

export class CollisionSystem {
  // プレイヤーと敵の衝突を検出
  public static checkPlayerEnemyCollisions(
    player: Player, 
    enemies: Enemy[],
    currentHp: number  // ← 追加：現在のHPを引数として受け取る
  ): { 
    collidedEnemies: Enemy[], 
    shouldGameOver: boolean,
    hpDamage: number 
  } {
    const collidedEnemies: Enemy[] = [];
    let shouldGameOver = false;
    let hpDamage = 0;

    for (const enemy of enemies) {
      if (isColliding(player, enemy)) {
        collidedEnemies.push(enemy);
        hpDamage++;
      }
    }

    if (hpDamage > 0) {
      // 現在のHPを使ってゲームオーバー判定
      shouldGameOver = (currentHp - hpDamage) <= 0;
    }

    return { collidedEnemies, shouldGameOver, hpDamage };
  }

  // 弾と敵の衝突を検出
  public static checkBulletEnemyCollisions(
    bullets: Bullet[], 
    enemies: Enemy[]
  ): { 
    collidedBullets: Bullet[], 
    collidedEnemies: Enemy[],
    scoreIncrease: number 
  } {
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
              scoreIncrease += 100; // 敵1体につき100点
            }
          }
        }
      }
    }

    return { collidedBullets, collidedEnemies, scoreIncrease };
  }

  // 衝突に基づいてゲーム状態を更新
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
    const bulletEnemyResult = this.checkBulletEnemyCollisions(bullets, enemies);
    const filteredBullets = bullets.filter(bullet => !bulletEnemyResult.collidedBullets.includes(bullet));
    const filteredEnemies = enemies.filter(enemy => !bulletEnemyResult.collidedEnemies.includes(enemy));
    const newScore = currentScore + bulletEnemyResult.scoreIncrease;

    // プレイヤーと敵の衝突を処理（現在のHPを渡す）
    const playerEnemyResult = this.checkPlayerEnemyCollisions(player, filteredEnemies, currentHp);
    const finalEnemies = filteredEnemies.filter(enemy => !playerEnemyResult.collidedEnemies.includes(enemy));
    const newHp = currentHp - playerEnemyResult.hpDamage;
    const shouldGameOver = playerEnemyResult.shouldGameOver;

    return {
      remainingBullets: filteredBullets,
      remainingEnemies: finalEnemies,
      newScore,
      newHp,
      shouldGameOver
    };
  }
}