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
import { MovementSystem } from '../systems/MovementSystem';
import { SpawnSystem } from '../systems/SpawnSystem';
import { GameStateSystem } from '../systems/GameStateSystem'; // ← 追加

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
  // ゲーム状態管理システム
  private gameStateSystem: GameStateSystem;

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
    // ゲーム状態管理システムの初期化
    this.gameStateSystem = new GameStateSystem();
    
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
    // ゲームがプレイ中でなければ更新しない
    if (!this.gameStateSystem.isPlaying()) return;

    const now = Date.now();

    // 移動システムに委譲
    MovementSystem.updatePlayerMovement(this.player, this.input);

    // 弾発射
    if (this.input.shoot && now - this.lastFireTime > BULLET_FIRE_RATE) {
      // ファクトリーを使って弾を生成
      this.bullets.push(BulletFactory.createPlayerBullet(this.player.position));
      this.lastFireTime = now;
    }

    // オブジェクトの自動移動を移動システムに委譲
    MovementSystem.updateObjectMovement(this.stars);
    MovementSystem.updateObjectMovement(this.bullets);
    MovementSystem.updateObjectMovement(this.enemies);

    // 生成システムに委譲
    this.stars = SpawnSystem.filterStars(this.stars, GAME_HEIGHT);
    this.bullets = SpawnSystem.filterBullets(this.bullets, GAME_HEIGHT);
    this.enemies = SpawnSystem.filterEnemies(this.enemies, GAME_HEIGHT, ENEMY_SIZE);
    this.stars = SpawnSystem.replenishStars(this.stars, STAR_COUNT);
    this.enemies = SpawnSystem.spawnEnemy(this.enemies, ENEMY_SPAWN_RATE);

    // 衝突検出システムに委譲
    const collisionResult = CollisionSystem.processCollisions(
      this.player,
      this.bullets,
      this.enemies,
      this.gameStateSystem.getScore(),
      this.gameStateSystem.getHp()
    );

    // 衝突結果を反映
    this.bullets = collisionResult.remainingBullets;
    this.enemies = collisionResult.remainingEnemies;
    
    // ゲーム状態を更新
    this.gameStateSystem.updateState(
      collisionResult.newScore,
      collisionResult.newHp,
      collisionResult.shouldGameOver ? 'gameOver' : 'playing'
    );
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
      this.gameStateSystem.getScore(),
      this.gameStateSystem.getHp(),
      this.gameStateSystem.getGameState()
    );
  }

  // === ゲームリセット ===
  public reset() {
    // ゲーム状態をリセット
    this.gameStateSystem.reset();
    
    // ゲームオブジェクトをリセット
    this.player = GameFactory.createPlayer();
    this.bullets = [];
    this.enemies = [];
    this.initStars();
  }

  // === ゲーム状態のゲッター ===
  public getScore(): number {
    return this.gameStateSystem.getScore();
  }

  public getHp(): number {
    return this.gameStateSystem.getHp();
  }

  public getGameState(): 'playing' | 'gameOver' {
    return this.gameStateSystem.getGameState();
  }
}