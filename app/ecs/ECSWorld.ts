/**
 * ECSのワールド（ゲーム全体を管理）
 */

import { EntityManager } from './EntityManager';
import { SystemManager } from './SystemManager';
import type { Entity } from './Entity';

export class ECSWorld {
  private entityManager: EntityManager;
  private systemManager: SystemManager;
  private deltaTime: number = 1000 / 60; // 60fpsを想定

  constructor() {
    this.entityManager = new EntityManager();
    this.systemManager = new SystemManager();
  }

  // エンティティを作成
  public createEntity(): Entity {
    return this.entityManager.createEntity();
  }

  // システムを追加
  public addSystem(system: any): void {
    this.systemManager.addSystem(system);
  }

  // ゲームを更新
  public update(): void {
    // まずシステムを更新
    this.systemManager.update(this.entityManager.getEntities(), this.deltaTime);
    
    // 死んだエンティティをクリーンアップ
    this.entityManager.cleanupDeadEntities();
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
}