/**
 * ゲームのメインロジックを管理するクラス
 */

import { 
  clamp, 
  createVector2, 
  distance, 
  lerp, 
  isColliding 
} from '../utils';
import type { 
  Vector2, 
  GameObject, 
  Player, 
  Enemy, 
  Bullet, 
  Star 
} from '../types';
import { GameFactory } from '../factory/GameFactory';
import { EnemyFactory } from '../factory/EnemyFactory';
import { BulletFactory } from '../factory/BulletFactory';
import { GameRenderer } from '../renderer/GameRenderer';
import { CollisionSystem } from '../systems/CollisionSystem';
import { MovementSystem } from '../systems/MovementSystem'; // ← 追加

// ====== 定数（Gameクラス内でのみ使用） ======
const GAME_WIDTH = 320;
const GAME_HEIGHT = 568;
const PLAYER_SIZE = 20;
const PLAYER_SPEED = 4.5;
const BULLET_SIZE = 4;
const BULLET_SPEED = 7;
const ENEMY_SIZE = 16;
const ENEMY_SPEED = 1.5;
const STAR_COUNT = 50;
const ENEMY_SPAWN_RATE = 0.015;
const BULLET_FIRE_RATE = 120;

// ====== ゲームクラス ======
export class Game {
  // ゲームの状態
  public score: number = 0;
  public hp: number = 3;
  public gameState: 'playing' | 'gameOver' = 'playing';

  // ゲームオブジェクト
  private player: Player;
  private bullets: Bullet[] = [];
  private enemies: Enemy[] = [];
  private stars: Star[] = [];

  // 入力状態
  public input = {
    left: false,
    right: false,
    up: false,
    down: false,
    shoot: false,
    mousePos: createVector2(GAME_WIDTH / 2, GAME_HEIGHT / 2),
    touching: false,
    targetPos: createVector2(GAME_WIDTH / 2, GAME_HEIGHT - 60),
  };

  private lastFireTime: number = 0;

  constructor() {
    // ファクトリーを使ってプレイヤーと星を生成
    this.player = GameFactory.createPlayer();
    this.stars = GameFactory.createStars();
  }

  // === 初期化 ===
  private initStars() {
    this.stars = GameFactory.createStars();
  }

  // === ゲーム更新 ===
  public update() {
    if (this.gameState === 'gameOver') return;

    const now = Date.now();

    // ★★★ 移動システムに委譲 ★★★
    MovementSystem.updatePlayerMovement(this.player, this.input);

    // 弾発射
    if (this.input.shoot && now - this.lastFireTime > BULLET_FIRE_RATE) {
      // ファクトリーを使って弾を生成
      this.bullets.push(BulletFactory.createPlayerBullet(this.player.position));
      this.lastFireTime = now;
    }

    // ★★★ オブジェクトの自動移動を移動システムに委譲 ★★★
    MovementSystem.updateObjectMovement(this.stars);
    MovementSystem.updateObjectMovement(this.bullets);
    MovementSystem.updateObjectMovement(this.enemies);

    // オブジェクトの更新・削除
    this.stars = this.stars.filter((s) => s.position.y > -s.size && s.position.y < GAME_HEIGHT + s.size);
    this.bullets = this.bullets.filter(
      (b) => b.position.y > -20 && b.position.y < GAME_HEIGHT + 20
    );
    this.enemies = this.enemies.filter(
      (e) => e.position.y < GAME_HEIGHT + e.size + 10
    );

    // 星の補充
    if (this.stars.length < STAR_COUNT) {
      const missingCount = STAR_COUNT - this.stars.length;
      for (let i = 0; i < missingCount; i++) {
        this.stars.push({
          position: createVector2(
            Math.random() * GAME_WIDTH,
            -Math.random() * 100
          ),
          velocity: createVector2(0, Math.random() * 1.5 + 0.3),
          size: Math.random() * 2 + 0.5,
          color: '#fff',
          active: true,
          brightness: Math.random() * 0.8 + 0.2,
        });
      }
    }

    // 敵生成
    if (Math.random() < ENEMY_SPAWN_RATE) {
      // ファクトリーを使って敵を生成
      this.enemies.push(EnemyFactory.createEnemy());
    }

    // 衝突検出システムに委譲
    const collisionResult = CollisionSystem.processCollisions(
      this.player,
      this.bullets,
      this.enemies,
      this.score,
      this.hp
    );

    // 衝突結果を反映
    this.bullets = collisionResult.remainingBullets;
    this.enemies = collisionResult.remainingEnemies;
    this.score = collisionResult.newScore;
    this.hp = collisionResult.newHp;
    
    if (collisionResult.shouldGameOver) {
      this.gameState = 'gameOver';
    }
  }

  // === 描画 ===
  public render(ctx: CanvasRenderingContext2D) {
    // レンダラーに描画を委譲
    GameRenderer.render(
      ctx,
      this.player,
      this.enemies,
      this.bullets,
      this.stars,
      this.score,
      this.hp,
      this.gameState
    );
  }

  // === ゲームリセット ===
  public reset() {
    this.player = GameFactory.createPlayer();
    this.bullets = [];
    this.enemies = [];
    this.score = 0;
    this.hp = 3;
    this.gameState = 'playing';
    this.initStars();
  }
}