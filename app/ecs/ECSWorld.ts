/**
 * ECSのワールド（ゲーム全体を管理）（最適化版）
 */

import { EntityManager } from './EntityManager';
import { SystemManager } from './SystemManager';
import type { Entity } from './Entity';

export class ECSWorld {
  private entityManager: EntityManager;
  private systemManager: SystemManager;
  private lastTime: number = 0;
  private frameCount: number = 0;
  private fps: number = 60;

  constructor() {
    this.entityManager = new EntityManager();
    this.systemManager = new SystemManager();
    this.lastTime = performance.now();
  }

  // エンティティを作成
  public createEntity(): Entity {
    return this.entityManager.createEntity();
  }

  // システムを追加
  public addSystem(system: any): void {
    this.systemManager.addSystem(system);
  }

  // ゲームを更新（パフォーマンス最適化版）
  public update(): void {
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // 実際のdeltaTimeを使用（可変フレームレート対応）
    const fixedDeltaTime = Math.min(deltaTime, 1000 / 30); // 最大30fps分の更新

    // まずシステムを更新
    this.systemManager.update(this.entityManager.getEntities(), fixedDeltaTime);
    
    // 死んだエンティティをクリーンアップ
    this.entityManager.cleanupDeadEntities();

    // FPS計算（デバッグ用）
    this.frameCount++;
    if (currentTime - this.lastTime > 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
    }
  }

  // タグでエンティティを取得
  public getEntitiesByTag(tag: string): Entity[] {
    return this.entityManager.getEntitiesByTag(tag);
  }

  // コンポーネントでエンティティを取得
  public getEntitiesWithComponent(componentType: string): Entity[] {
    return this.entityManager.getEntitiesWithComponent(componentType);
  }

  // エンティティを破棄
  public destroyEntity(entityId: number): void {
    this.entityManager.destroyEntity(entityId);
  }

  // エンティティマネージャーを取得
  public getEntityManager(): EntityManager {
    return this.entityManager;
  }

  // システムマネージャーを取得
  public getSystemManager(): SystemManager {
    return this.systemManager;
  }

  // 現在のFPSを取得
  public getFPS(): number {
    return this.fps;
  }

  // エンティティ総数を取得
  public getTotalEntityCount(): number {
    return this.entityManager.getEntityCount();
  }
}