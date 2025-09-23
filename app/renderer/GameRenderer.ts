/**
 * ゲームの描画を管理するレンダラークラス
 */

import type { 
    CanvasRenderingContext2D, 
    CanvasGradient 
  } from 'react';
  import type { 
    Player, 
    Enemy, 
    Bullet, 
    Star 
  } from '../types';
  
  // ====== 定数（レンダラーでのみ使用） ======
  const GAME_WIDTH = 320;
  const GAME_HEIGHT = 568;
  const PLAYER_SIZE = 20;
  
  export class GameRenderer {
    // ゲーム全体を描画
    public static render(
      ctx: CanvasRenderingContext2D,
      player: Player,
      enemies: Enemy[],
      bullets: Bullet[],
      stars: Star[],
      score: number,
      hp: number,
      gameState: 'playing' | 'gameOver'
    ) {
      // 背景
      ctx.fillStyle = '#000011';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  
      // 星
      stars.forEach((star) => {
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
      bullets.forEach((b) => {
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(b.position.x, b.position.y, b.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
  
      // 敵
      enemies.forEach((e) => {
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
  }