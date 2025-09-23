/**
 * 完全なECSアーキテクチャに対応したゲームマネージャー
 */

import { ECSWorld } from '../ecs/ECSWorld';
import { PositionComponent, VelocityComponent, SizeComponent, AppearanceComponent, PlayerComponent, EnemyComponent, BulletComponent, StarComponent, TagComponent } from '../ecs/ComponentTypes';
import { MovementSystem } from '../systems/MovementSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { SpawnSystem } from '../systems/SpawnSystem';
import { GameStateSystem } from '../systems/GameStateSystem';
import { GameRenderer } from '../renderer/GameRenderer';
import { createVector2 } from '../utils/vectorUtils';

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
  private ecsWorld: ECSWorld;
  private gameStateSystem: GameStateSystem;
  private playerEntityId: number = -1;
  private lastFireTime: number = 0;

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

  constructor() {
    this.ecsWorld = new ECSWorld();
    this.gameStateSystem = new GameStateSystem();
    this.initialize();
  }

  // 初期化
  private initialize(): void {
    // プレイヤーを作成
    this.createPlayer();
    
    // 星を作成
    this.createStars();
    
    // システムを登録
    this.registerSystems();
  }

  // プレイヤーを作成
  private createPlayer(): void {
    const playerEntity = this.ecsWorld.createEntity();
    this.playerEntityId = playerEntity.getId();
    
    playerEntity.addComponent<PositionComponent>('PositionComponent', {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT - 60
    });
    
    playerEntity.addComponent<VelocityComponent>('VelocityComponent', {
      x: 0,
      y: 0
    });
    
    playerEntity.addComponent<SizeComponent>('SizeComponent', {
      width: PLAYER_SIZE,
      height: PLAYER_SIZE
    });
    
    playerEntity.addComponent<AppearanceComponent>('AppearanceComponent', {
      color: '#00ff88',
      active: true
    });
    
    playerEntity.addComponent<PlayerComponent>('PlayerComponent', {
      health: 3
    });
    
    playerEntity.addComponent<TagComponent>('TagComponent', {
      tag: 'player'
    });
  }

  // 星を作成
  private createStars(): void {
    for (let i = 0; i < STAR_COUNT; i++) {
      const starEntity = this.ecsWorld.createEntity();
      
      starEntity.addComponent<PositionComponent>('PositionComponent', {
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * GAME_HEIGHT
      });
      
      starEntity.addComponent<VelocityComponent>('VelocityComponent', {
        x: 0,
        y: Math.random() * 1.5 + 0.3
      });
      
      starEntity.addComponent<SizeComponent>('SizeComponent', {
        width: Math.random() * 2 + 0.5,
        height: Math.random() * 2 + 0.5
      });
      
      starEntity.addComponent<AppearanceComponent>('AppearanceComponent', {
        color: '#fff',
        active: true
      });
      
      starEntity.addComponent<StarComponent>('StarComponent', {
        brightness: Math.random() * 0.8 + 0.2
      });
      
      starEntity.addComponent<TagComponent>('TagComponent', {
        tag: 'star'
      });
    }
  }

  // システムを登録
  private registerSystems(): void {
    // ここに各システムを登録
    // ※ 実際のシステムは、それぞれのupdateメソッドをECS対応にする必要があります
  }

  // ゲーム更新
  public update(): void {
    if (!this.gameStateSystem.isPlaying()) return;

    const now = Date.now();

    // 入力処理（弾発射）
    this.handleInput(now);

    // ECSワールドを更新
    this.ecsWorld.update();

    // 衝突検出（簡易版 - 完全なECS対応にはCollisionSystemのリファクタリングが必要）
    this.checkCollisions();

    // 星の補充
    this.replenishStars();

    // 敵の生成
    this.spawnEnemies();
  }

  // 入力処理（弾発射）
  private handleInput(now: number): void {
    if (this.input.shoot && now - this.lastFireTime > BULLET_FIRE_RATE) {
      this.createBullet();
      this.lastFireTime = now;
    }
  }

  // 弾を作成
  private createBullet(): void {
    const playerEntity = this.ecsWorld.getEntitiesByTag('player')[0];
    if (!playerEntity) return;

    const position = playerEntity.getComponent<PositionComponent>('PositionComponent');
    if (!position) return;

    const bulletEntity = this.ecsWorld.createEntity();
    
    bulletEntity.addComponent<PositionComponent>('PositionComponent', {
      x: position.x,
      y: position.y
    });
    
    bulletEntity.addComponent<VelocityComponent>('VelocityComponent', {
      x: 0,
      y: -BULLET_SPEED
    });
    
    bulletEntity.addComponent<SizeComponent>('SizeComponent', {
      width: BULLET_SIZE,
      height: BULLET_SIZE
    });
    
    bulletEntity.addComponent<AppearanceComponent>('AppearanceComponent', {
      color: '#ffff00',
      active: true
    });
    
    bulletEntity.addComponent<BulletComponent>('BulletComponent', {
      owner: 'player'
    });
    
    bulletEntity.addComponent<TagComponent>('TagComponent', {
      tag: 'bullet'
    });
  }

  // 衝突検出（簡易版）
  private checkCollisions(): void {
    const playerEntities = this.ecsWorld.getEntitiesByTag('player');
    const enemyEntities = this.ecsWorld.getEntitiesByTag('enemy');
    const bulletEntities = this.ecsWorld.getEntitiesByTag('bullet');

    if (playerEntities.length === 0) return;

    const playerEntity = playerEntities[0];
    const playerPosition = playerEntity.getComponent<PositionComponent>('PositionComponent');
    const playerSize = playerEntity.getComponent<SizeComponent>('SizeComponent');
    
    if (!playerPosition || !playerSize) return;

    // プレイヤーと敵の衝突
    for (const enemyEntity of enemyEntities) {
      const enemyPosition = enemyEntity.getComponent<PositionComponent>('PositionComponent');
      const enemySize = enemyEntity.getComponent<SizeComponent>('SizeComponent');
      
      if (!enemyPosition || !enemySize) continue;

      const distance = Math.sqrt(
        Math.pow(playerPosition.x - enemyPosition.x, 2) + 
        Math.pow(playerPosition.y - enemyPosition.y, 2)
      );
      
      if (distance < (playerSize.width + enemySize.width) / 2) {
        // プレイヤーにダメージ
        const playerComponent = playerEntity.getComponent<PlayerComponent>('PlayerComponent');
        if (playerComponent) {
          this.gameStateSystem.reduceHp(1);
          enemyEntity.setAlive(false); // 敵を破棄
        }
      }
    }

    // 弾と敵の衝突
    for (const bulletEntity of bulletEntities) {
      const bulletPosition = bulletEntity.getComponent<PositionComponent>('PositionComponent');
      const bulletSize = bulletEntity.getComponent<SizeComponent>('SizeComponent');
      const bulletComponent = bulletEntity.getComponent<BulletComponent>('BulletComponent');
      
      if (!bulletPosition || !bulletSize || !bulletComponent || bulletComponent.owner !== 'player') continue;

      for (const enemyEntity of enemyEntities) {
        const enemyPosition = enemyEntity.getComponent<PositionComponent>('PositionComponent');
        const enemySize = enemyEntity.getComponent<SizeComponent>('SizeComponent');
        
        if (!enemyPosition || !enemySize) continue;

        const distance = Math.sqrt(
          Math.pow(bulletPosition.x - enemyPosition.x, 2) + 
          Math.pow(bulletPosition.y - enemyPosition.y, 2)
        );
        
        if (distance < (bulletSize.width + enemySize.width) / 2) {
          // スコアを加算
          this.gameStateSystem.addScore(100);
          bulletEntity.setAlive(false); // 弾を破棄
          enemyEntity.setAlive(false); // 敵を破棄
          break;
        }
      }
    }
  }

  // 星の補充
  private replenishStars(): void {
    const starEntities = this.ecsWorld.getEntitiesByTag('star');
    const missingCount = STAR_COUNT - starEntities.length;

    for (let i = 0; i < missingCount; i++) {
      const starEntity = this.ecsWorld.createEntity();
      
      starEntity.addComponent<PositionComponent>('PositionComponent', {
        x: Math.random() * GAME_WIDTH,
        y: -Math.random() * 100
      });
      
      starEntity.addComponent<VelocityComponent>('VelocityComponent', {
        x: 0,
        y: Math.random() * 1.5 + 0.3
      });
      
      starEntity.addComponent<SizeComponent>('SizeComponent', {
        width: Math.random() * 2 + 0.5,
        height: Math.random() * 2 + 0.5
      });
      
      starEntity.addComponent<AppearanceComponent>('AppearanceComponent', {
        color: '#fff',
        active: true
      });
      
      starEntity.addComponent<StarComponent>('StarComponent', {
        brightness: Math.random() * 0.8 + 0.2
      });
      
      starEntity.addComponent<TagComponent>('TagComponent', {
        tag: 'star'
      });
    }
  }

  // 敵の生成
  private spawnEnemies(): void {
    if (Math.random() < ENEMY_SPAWN_RATE) {
      const enemyEntity = this.ecsWorld.createEntity();
      
      enemyEntity.addComponent<PositionComponent>('PositionComponent', {
        x: Math.random() * (GAME_WIDTH - ENEMY_SIZE),
        y: -ENEMY_SIZE
      });
      
      enemyEntity.addComponent<VelocityComponent>('VelocityComponent', {
        x: 0,
        y: ENEMY_SPEED
      });
      
      enemyEntity.addComponent<SizeComponent>('SizeComponent', {
        width: ENEMY_SIZE,
        height: ENEMY_SIZE
      });
      
      enemyEntity.addComponent<AppearanceComponent>('AppearanceComponent', {
        color: '#ff4444',
        active: true
      });
      
      enemyEntity.addComponent<EnemyComponent>('EnemyComponent', {
        type: 'basic'
      });
      
      enemyEntity.addComponent<TagComponent>('TagComponent', {
        tag: 'enemy'
      });
    }
  }

  // 描画
  public render(ctx: CanvasRenderingContext2D): void {
    GameRenderer.renderECS(
      ctx,
      this.ecsWorld,
      this.gameStateSystem.getScore(),
      this.gameStateSystem.getHp(),
      this.gameStateSystem.getGameState()
    );
  }

  // ゲームリセット
  public reset(): void {
    this.gameStateSystem.reset();
    
    // すべてのエンティティを破棄
    const entities = this.ecsWorld.getEntityManager().getEntities();
    for (const entity of entities) {
      this.ecsWorld.destroyEntity(entity.getId());
    }
    
    // 再初期化
    this.initialize();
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

  // 入力状態のゲッター/セッター
  public getInput(): typeof this.input {
    return this.input;
  }
}