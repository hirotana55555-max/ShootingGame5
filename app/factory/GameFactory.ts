/**
 * ゲームオブジェクトの生成を管理するファクトリークラス
 */

import type { Player, Star } from '../types';
import { createVector2 } from '../utils/vectorUtils';

// ====== 定数（ファクトリーでのみ使用） ======
const GAME_WIDTH = 320;
const GAME_HEIGHT = 568;
const PLAYER_SIZE = 20;
const STAR_COUNT = 50;

export class GameFactory {
  // プレイヤーを生成
  public static createPlayer(): Player {
    return {
      position: createVector2(GAME_WIDTH / 2, GAME_HEIGHT - 60),
      velocity: createVector2(0, 0),
      size: PLAYER_SIZE,
      color: '#00ff88',
      active: true,
      health: 3,
    };
  }

  // 星を生成
  public static createStars(): Star[] {
    return Array.from({ length: STAR_COUNT }, () => ({
      position: createVector2(
        Math.random() * GAME_WIDTH,
        Math.random() * GAME_HEIGHT
      ),
      velocity: createVector2(0, Math.random() * 1.5 + 0.3),
      size: Math.random() * 2 + 0.5,
      color: '#fff',
      active: true,
      brightness: Math.random() * 0.8 + 0.2,
    }));
  }
}