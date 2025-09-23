/**
 * 敵の生成を管理するファクトリークラス
 */

import type { Enemy } from '../types';
import { createVector2 } from '../utils/vectorUtils';

// ====== 定数（ファクトリーでのみ使用） ======
const GAME_WIDTH = 320;
const ENEMY_SIZE = 16;
const ENEMY_SPEED = 1.5;

export class EnemyFactory {
  // 敵を生成
  public static createEnemy(): Enemy {
    return {
      position: createVector2(
        Math.random() * (GAME_WIDTH - ENEMY_SIZE),
        -ENEMY_SIZE
      ),
      velocity: createVector2(0, ENEMY_SPEED),
      size: ENEMY_SIZE,
      color: '#ff4444',
      active: true,
      type: 'basic',
    };
  }
}