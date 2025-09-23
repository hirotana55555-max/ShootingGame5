/**
 * オブジェクト生成を管理するシステムクラス（ECS第三歩）
 */

import { createVector2 } from '../utils/vectorUtils';
import type { Star, Enemy, Bullet } from '../types';
import { EnemyFactory } from '../factory/EnemyFactory';

// ====== 定数（生成システムでのみ使用） ======
const GAME_WIDTH = 320;
const GAME_HEIGHT = 568;
const STAR_COUNT = 50;
const ENEMY_SIZE = 16;

export class SpawnSystem {
  // 星を補充
  public static replenishStars(stars: Star[], targetCount: number = STAR_COUNT): Star[] {
    const currentCount = stars.length;
    if (currentCount >= targetCount) {
      return [...stars];
    }

    const newStars = [...stars];
    const missingCount = targetCount - currentCount;

    for (let i = 0; i < missingCount; i++) {
      newStars.push({
        position: createVector2(
          Math.random() * GAME_WIDTH,
          -Math.random() * 100 // 画面上部から出現
        ),
        velocity: createVector2(0, Math.random() * 1.5 + 0.3),
        size: Math.random() * 2 + 0.5,
        color: '#fff',
        active: true,
        brightness: Math.random() * 0.8 + 0.2,
      });
    }

    return newStars;
  }

  // 敵を生成（確率に基づく）
  public static spawnEnemy(enemies: Enemy[], spawnRate: number): Enemy[] {
    const newEnemies = [...enemies];
    
    if (Math.random() < spawnRate) {
      newEnemies.push(EnemyFactory.createEnemy());
    }
    
    return newEnemies;
  }

  // 星のフィルタリング（画面外の星を削除）
  public static filterStars(stars: Star[], gameHeight: number = GAME_HEIGHT): Star[] {
    return stars.filter((s) => s.position.y > -s.size && s.position.y < gameHeight + s.size);
  }

  // 敵のフィルタリング（画面外の敵を削除）
  public static filterEnemies(enemies: Enemy[], gameHeight: number = GAME_HEIGHT, enemySize: number = ENEMY_SIZE): Enemy[] {
    return enemies.filter((e) => e.position.y < gameHeight + enemySize + 10);
  }

  // 弾のフィルタリング（画面外の弾を削除）
  public static filterBullets(bullets: Bullet[], gameHeight: number = GAME_HEIGHT): Bullet[] {
    return bullets.filter((b) => b.position.y > -20 && b.position.y < gameHeight + 20);
  }
}