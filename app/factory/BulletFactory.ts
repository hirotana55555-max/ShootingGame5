/**
 * 弾の生成を管理するファクトリークラス
 */

import type { Bullet } from '../types';
import type { Vector2 } from '../types';
import { createVector2 } from '../utils/vectorUtils';

// ====== 定数（ファクトリーでのみ使用） ======
const BULLET_SIZE = 4;
const BULLET_SPEED = 7;

export class BulletFactory {
  // プレイヤーの弾を生成
  public static createPlayerBullet(position: Vector2): Bullet {
    return {
      position: { ...position },
      velocity: createVector2(0, -BULLET_SPEED),
      size: BULLET_SIZE,
      color: '#ffff00',
      active: true,
      owner: 'player',
    };
  }
}