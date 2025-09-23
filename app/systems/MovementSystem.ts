/**
 * 移動を管理するシステムクラス（ECS第二歩）
 */

import { lerp, clamp, createVector2 } from '../utils';
import type { Player, Vector2 } from '../types';

// ====== 定数（移動システムでのみ使用） ======
const GAME_WIDTH = 320;
const GAME_HEIGHT = 568;
const PLAYER_SIZE = 20;
const PLAYER_SPEED = 4.5;

export class MovementSystem {
  // プレイヤーの移動を更新
  public static updatePlayerMovement(
    player: Player,
    input: {
      left: boolean;
      right: boolean;
      up: boolean;
      down: boolean;
      touching: boolean;
      mousePos: Vector2;
    },
    deltaTime: number = 1 // フレーム間の時間（今回は使用しないが、将来的に拡張可能）
  ): void {
    // キーボード入力に基づく目標速度
    let targetVelX = 0;
    let targetVelY = 0;
    
    if (input.left) targetVelX -= PLAYER_SPEED;
    if (input.right) targetVelX += PLAYER_SPEED;
    if (input.up) targetVelY -= PLAYER_SPEED;
    if (input.down) targetVelY += PLAYER_SPEED;

    // タッチ入力に基づく目標速度
    if (input.touching) {
      const dx = input.mousePos.x - player.position.x;
      const dy = input.mousePos.y - player.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist > 8) {
        const factor = Math.min(1, dist / 60);
        targetVelX = dx * 0.15 * factor;
        targetVelY = dy * 0.15 * factor;
        
        const speed = Math.sqrt(targetVelX * targetVelX + targetVelY * targetVelY);
        if (speed > PLAYER_SPEED) {
          targetVelX = (targetVelX / speed) * PLAYER_SPEED;
          targetVelY = (targetVelY / speed) * PLAYER_SPEED;
        }
      }
    }

    // 速度の滑らかな変化（リニア補間）
    player.velocity.x = lerp(player.velocity.x, targetVelX, 0.15);
    player.velocity.y = lerp(player.velocity.y, targetVelY, 0.15);

    // 位置の更新
    player.position.x += player.velocity.x;
    player.position.y += player.velocity.y;

    // 画面外に出ないように制限
    player.position.x = clamp(
      player.position.x,
      player.size / 2,
      GAME_WIDTH - player.size / 2
    );
    player.position.y = clamp(
      player.position.y,
      player.size / 2,
      GAME_HEIGHT - player.size / 2
    );
  }

  // オブジェクトの自動移動を更新（星、敵、弾）
  public static updateObjectMovement<T extends { position: Vector2; velocity: Vector2 }>(
    objects: T[],
    deltaTime: number = 1
  ): void {
    objects.forEach(obj => {
      obj.position.y += obj.velocity.y;
    });
  }
}