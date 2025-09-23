/**
 * ECSのエンティティを管理するマネージャー（最適化版）
 */

import { Entity } from './Entity';

export class EntityManager {
  private entities: Entity[] = [];
  private entityMap: { [id: number]: Entity } = {}; // IDで高速検索
  private nextEntityId: number = 1;
  private deadEntities: number[] = []; // 死んだエンティティを一時保存

  // エンティティを作成
  public createEntity(): Entity {
    const entity = new Entity(this.nextEntityId);
    this.entities.push(entity);
    this.entityMap[this.nextEntityId] = entity;
    return entity;
  }

  // タグでエンティティを取得（キャッシュ対応）
  public getEntitiesByTag(tag: string): Entity[] {
    return this.entities.filter(entity => {
      if (!entity.isAlive()) return false;
      const tagComponent = entity.getComponent<{ tag: string }>('TagComponent');
      return tagComponent && tagComponent.tag === tag;
    });
  }

  // エンティティを破棄（即時削除ではなくマーク）
  public destroyEntity(entityId: number): void {
    const entity = this.entityMap[entityId];
    if (entity) {
      entity.setAlive(false);
      this.deadEntities.push(entityId);
    }
  }

  // 死んだエンティティを一括削除（フレームの最後に実行）
  public cleanupDeadEntities(): void {
    if (this.deadEntities.length === 0) return;

    // 死んだエンティティを一括削除
    this.entities = this.entities.filter(entity => entity.isAlive());
    
    // マップからも削除
    for (const entityId of this.deadEntities) {
      delete this.entityMap[entityId];
    }
    
    this.deadEntities = [];
  }

  // すべてのエンティティを取得
  public getEntities(): Entity[] {
    return this.entities.filter(entity => entity.isAlive());
  }

  // 指定したコンポーネントを持つエンティティを取得
  public getEntitiesWithComponent(componentType: string): Entity[] {
    return this.entities.filter(entity => 
      entity.isAlive() && entity.hasComponent(componentType)
    );
  }

  // エンティティ数を取得
  public getEntityCount(): number {
    return this.entities.length;
  }
}