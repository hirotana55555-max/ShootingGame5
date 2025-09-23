/**
 * ゲームの描画を管理するレンダラークラス（ECS対応版）
 */

import type { ECSWorld } from '../ecs/ECSWorld';

// ====== 定数（レンダラーでのみ使用） ======
const GAME_WIDTH = 320;
const GAME_HEIGHT = 568;

export class GameRenderer {
  // 従来の描画メソッド（後方互換性のため残す）
  public static render(
    ctx: CanvasRenderingContext2D,
    player: any,
    enemies: any[],
    bullets: any[],
    stars: any[],
    score: number,
    hp: number,
    gameState: 'playing' | 'gameOver'
  ) {
    // 背景
    ctx.fillStyle = '#000011';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 星
    stars.forEach((star: any) => {
      ctx.fillStyle = `rgba(255,255,255,${star.brightness})`;
      ctx.beginPath();
      ctx.arc(star.position.x, star.position.y, star.size / 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // プレイヤー
    if (player.active) {
      ctx.fillStyle = player.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(player.position.x, player.position.y - player.size / 2);
      ctx.lineTo(player.position.x - player.size / 3, player.position.y + player.size / 2);
      ctx.lineTo(player.position.x, player.position.y + player.size / 4);
      ctx.lineTo(player.position.x + player.size / 3, player.position.y + player.size / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (Math.abs(player.velocity.x) > 0.5 || Math.abs(player.velocity.y) > 0.5) {
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.moveTo(player.position.x - 3, player.position.y + player.size / 2);
        ctx.lineTo(player.position.x, player.position.y + player.size / 2 + 8);
        ctx.lineTo(player.position.x + 3, player.position.y + player.size / 2);
        ctx.fill();
      }
    }

    // 弾
    bullets.forEach((b: any) => {
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(b.position.x, b.position.y, b.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // 敵
    enemies.forEach((e: any) => {
      ctx.fillStyle = e.color;
      ctx.strokeStyle = '#aa0000';
      ctx.lineWidth = 1;
      ctx.fillRect(
        e.position.x - e.size / 2,
        e.position.y - e.size / 2,
        e.size,
        e.size
      );
      ctx.strokeRect(
        e.position.x - e.size / 2,
        e.position.y - e.size / 2,
        e.size,
        e.size
      );
    });

    // UI
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(`スコア: ${score}`, 10, 25);
    ctx.fillStyle = '#ff0066';
    for (let i = 0; i < hp; i++) {
      ctx.fillText('♥', 10 + i * 20, 45);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = hp; i < 3; i++) {
      ctx.fillText('♡', 10 + i * 20, 45);
    }

    // ゲームオーバー画面
    if (gameState === 'gameOver') {
      const gradient = ctx.createRadialGradient(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        0,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        Math.max(GAME_WIDTH, GAME_HEIGHT)
      );
      gradient.addColorStop(0, 'rgba(255,0,0,0.1)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.8)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.fillStyle = 'white';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.strokeText('GAME OVER', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);
      ctx.fillText('GAME OVER', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);
      ctx.font = 'bold 18px Arial';
      ctx.fillStyle = '#ffff00';
      ctx.strokeText(
        `SCORE: ${score}`,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 + 10
      );
      ctx.fillText(
        `SCORE: ${score}`,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 + 10
      );
      ctx.font = '16px Arial';
      ctx.fillStyle = '#cccccc';
      ctx.fillText('タップでリスタート', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40);
      ctx.textAlign = 'left';
      ctx.strokeStyle = 'transparent';
      ctx.lineWidth = 1;
    }
  }

  // ECS対応の描画メソッド
  public static renderECS(
    ctx: CanvasRenderingContext2D,
    ecsWorld: ECSWorld,
    score: number,
    hp: number,
    gameState: 'playing' | 'gameOver'
  ) {
    // 背景
    ctx.fillStyle = '#000011';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 星を描画
    const starEntities = ecsWorld.getEntitiesByTag('star');
    for (const starEntity of starEntities) {
      const position = starEntity.getComponent<{ x: number; y: number }>('PositionComponent');
      const size = starEntity.getComponent<{ width: number; height: number }>('SizeComponent');
      const appearance = starEntity.getComponent<{ color: string; active: boolean }>('AppearanceComponent');
      const star = starEntity.getComponent<{ brightness: number }>('StarComponent');
      
      if (!position || !size || !appearance || !star || !appearance.active) continue;

      ctx.fillStyle = `rgba(255,255,255,${star.brightness})`;
      ctx.beginPath();
      ctx.arc(position.x, position.y, size.width / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // プレイヤーを描画
    const playerEntities = ecsWorld.getEntitiesByTag('player');
    if (playerEntities.length > 0) {
      const playerEntity = playerEntities[0];
      const position = playerEntity.getComponent<{ x: number; y: number }>('PositionComponent');
      const size = playerEntity.getComponent<{ width: number; height: number }>('SizeComponent');
      const appearance = playerEntity.getComponent<{ color: string; active: boolean }>('AppearanceComponent');
      const velocity = playerEntity.getComponent<{ x: number; y: number }>('VelocityComponent');
      
      if (!position || !size || !appearance || !velocity) return;
      
      if (appearance.active) {
        ctx.fillStyle = appearance.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(position.x, position.y - size.width / 2);
        ctx.lineTo(position.x - size.width / 3, position.y + size.width / 2);
        ctx.lineTo(position.x, position.y + size.width / 4);
        ctx.lineTo(position.x + size.width / 3, position.y + size.width / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (Math.abs(velocity.x) > 0.5 || Math.abs(velocity.y) > 0.5) {
          ctx.fillStyle = '#ff6600';
          ctx.beginPath();
          ctx.moveTo(position.x - 3, position.y + size.width / 2);
          ctx.lineTo(position.x, position.y + size.width / 2 + 8);
          ctx.lineTo(position.x + 3, position.y + size.width / 2);
          ctx.fill();
        }
      }
    }

    // 弾を描画
    const bulletEntities = ecsWorld.getEntitiesByTag('bullet');
    for (const bulletEntity of bulletEntities) {
      const position = bulletEntity.getComponent<{ x: number; y: number }>('PositionComponent');
      const size = bulletEntity.getComponent<{ width: number; height: number }>('SizeComponent');
      const appearance = bulletEntity.getComponent<{ color: string; active: boolean }>('AppearanceComponent');
      
      if (!position || !size || !appearance || !appearance.active) continue;

      ctx.fillStyle = appearance.color;
      ctx.shadowColor = appearance.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(position.x, position.y, size.width / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // 敵を描画
    const enemyEntities = ecsWorld.getEntitiesByTag('enemy');
    for (const enemyEntity of enemyEntities) {
      const position = enemyEntity.getComponent<{ x: number; y: number }>('PositionComponent');
      const size = enemyEntity.getComponent<{ width: number; height: number }>('SizeComponent');
      const appearance = enemyEntity.getComponent<{ color: string; active: boolean }>('AppearanceComponent');
      
      if (!position || !size || !appearance || !appearance.active) continue;

      ctx.fillStyle = appearance.color;
      ctx.strokeStyle = '#aa0000';
      ctx.lineWidth = 1;
      ctx.fillRect(
        position.x - size.width / 2,
        position.y - size.height / 2,
        size.width,
        size.height
      );
      ctx.strokeRect(
        position.x - size.width / 2,
        position.y - size.height / 2,
        size.width,
        size.height
      );
    }

    // UI
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(`スコア: ${score}`, 10, 25);
    ctx.fillStyle = '#ff0066';
    for (let i = 0; i < hp; i++) {
      ctx.fillText('♥', 10 + i * 20, 45);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = hp; i < 3; i++) {
      ctx.fillText('♡', 10 + i * 20, 45);
    }

    // ゲームオーバー画面
    if (gameState === 'gameOver') {
      const gradient = ctx.createRadialGradient(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        0,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        Math.max(GAME_WIDTH, GAME_HEIGHT)
      );
      gradient.addColorStop(0, 'rgba(255,0,0,0.1)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.8)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.fillStyle = 'white';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.strokeText('GAME OVER', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);
      ctx.fillText('GAME OVER', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);
      ctx.font = 'bold 18px Arial';
      ctx.fillStyle = '#ffff00';
      ctx.strokeText(
        `SCORE: ${score}`,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 + 10
      );
      ctx.fillText(
        `SCORE: ${score}`,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2 + 10
      );
      ctx.font = '16px Arial';
      ctx.fillStyle = '#cccccc';
      ctx.fillText('タップでリスタート', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40);
      ctx.textAlign = 'left';
      ctx.strokeStyle = 'transparent';
      ctx.lineWidth = 1;
    }
  }
}