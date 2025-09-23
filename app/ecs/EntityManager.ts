/**
 * ECSのエンティティを管理するマネージャー
 */

import { Entity } from './Entity';

export class EntityManager {
  private entities: Entity[] = [];
  private nextEntityId: number = 1;

  // エンティティを作成
  public createEntity(): Entity {
    const entity = new Entity(this.nextEntityId++);
    this.entities.push(entity);
    return entity;
  }

  // タグでエンティティを取得
  public getEntitiesByTag(tag: string): Entity[] {
    return this.entities.filter(entity => {
      const tagComponent = entity.getComponent<{ tag: string }>('TagComponent');
      return tagComponent && tagComponent.tag === tag;
    });
  }

  // エンティティを破棄
  public destroyEntity(entityId: number): void {
    const index = this.entities.findIndex(entity => entity.getId() === entityId);
    if (index !== -1) {
      this.entities[index].setAlive(false);
      // 実際の削除は後で一括で行う
    }
  }

  // 死んだエンティティを一括削除
  public cleanupDeadEntities(): void {
    this.entities = this.entities.filter(entity => entity.isAlive());
  }

  // すべてのエンティティを取得
  public getEntities(): Entity[] {
    return this.entities;
  }

  // 指定したコンポーネントを持つエンティティを取得
  public getEntitiesWithComponent(componentType: string): Entity[] {
    return this.entities.filter(entity => entity.hasComponent(componentType));
  }
}