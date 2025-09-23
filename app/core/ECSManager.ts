/**
 * ECSシステムを統合管理するマネージャークラス（ECS第五歩）
 */

import type { Player, Enemy, Bullet, Star } from '../types';
import { MovementSystem } from '../systems/MovementSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { SpawnSystem } from '../systems/SpawnSystem';
import { GameStateSystem } from '../systems/GameStateSystem';
import { GameFactory } from '../factory/GameFactory';
import { EnemyFactory } from '../factory/EnemyFactory';
import { BulletFactory } from '../factory/BulletFactory';

// ====== 定数 ======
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

export class ECSManager {
  // ゲーム状態
  private gameStateSystem: GameStateSystem;
  
  // ゲームオブジェクト
  private player: Player; // ← 初期化済みにする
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
    mousePos: { x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 },
    touching: false,
    targetPos: { x: GAME_WIDTH / 2, y: GAME_HEIGHT - 60 },
  };

  private lastFireTime: number = 0;

  constructor() {
    this.gameStateSystem = new GameStateSystem();
    // ★★★ 修正：コンストラクター内で直接初期化 ★★★
    this.player = GameFactory.createPlayer();
    this.stars = GameFactory.createStars();
    // initialize() メソッドは削除（不要）
  }

  // ゲーム状態の初期化（リセット用）
  private initStars(): void {
    this.stars = GameFactory.createStars();
  }

  // ゲーム更新（ECSスタイルのメインループ）
  public update(): void {
    // ゲームがプレイ中でなければ更新しない
    if (!this.gameStateSystem.isPlaying()) return;

    const now = Date.now();

    // 1. 入力処理（弾発射）
    this.handleInput(now);

    // 2. 移動システム
    MovementSystem.updatePlayerMovement(this.player, this.input);
    MovementSystem.updateObjectMovement(this.stars);
    MovementSystem.updateObjectMovement(this.bullets);
    MovementSystem.updateObjectMovement(this.enemies);

    // 3. 生成システム
    this.stars = SpawnSystem.filterStars(this.stars, GAME_HEIGHT);
    this.bullets = SpawnSystem.filterBullets(this.bullets, GAME_HEIGHT);
    this.enemies = SpawnSystem.filterEnemies(this.enemies, GAME_HEIGHT, ENEMY_SIZE);
    this.stars = SpawnSystem.replenishStars(this.stars, STAR_COUNT);
    this.enemies = SpawnSystem.spawnEnemy(this.enemies, ENEMY_SPAWN_RATE);

    // 4. 衝突検出システム
    const collisionResult = CollisionSystem.processCollisions(
      this.player,
      this.bullets,
      this.enemies,
      this.gameStateSystem.getScore(),
      this.gameStateSystem.getHp()
    );

    // 5. 状態更新
    this.bullets = collisionResult.remainingBullets;
    this.enemies = collisionResult.remainingEnemies;
    this.gameStateSystem.updateState(
      collisionResult.newScore,
      collisionResult.newHp,
      collisionResult.shouldGameOver ? 'gameOver' : 'playing'
    );
  }

  // 描画
  public render(ctx: CanvasRenderingContext2D): void {
    // レンダラーに描画を委譲
    import('../renderer/GameRenderer').then(({ GameRenderer }) => {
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
    });
  }

  // 入力処理（弾発射）
  private handleInput(now: number): void {
    if (this.input.shoot && now - this.lastFireTime > BULLET_FIRE_RATE) {
      this.bullets.push(BulletFactory.createPlayerBullet(this.player.position));
      this.lastFireTime = now;
    }
  }

  // ゲームリセット
  public reset(): void {
    this.gameStateSystem.reset();
    this.player = GameFactory.createPlayer();
    this.bullets = [];
    this.enemies = [];
    this.initStars();
  }

  // ゲーム状態のゲッター
  public getScore(): number {
    return this.gameStateSystem.getScore();
  }

  public getHp(): number {
    return this.gameStateSystem.getHp();
  }

  public getGameState(): 'playing' | 'gameOver' {
    return this.gameStateSystem.getGameState();
  }

  // ゲームオブジェクトのゲッター
  public getPlayer(): Player {
    return this.player;
  }

  public getBullets(): Bullet[] {
    return this.bullets;
  }

  public getEnemies(): Enemy[] {
    return this.enemies;
  }

  public getStars(): Star[] {
    return this.stars;
  }

  // 入力状態のゲッター/セッター
  public getInput(): typeof this.input {
    return this.input;
  }
}