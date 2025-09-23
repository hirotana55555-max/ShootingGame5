/**
 * ゲーム全体で使用する型定義（ECS対応版）
 */

// エンティティマネージャー
export type EntityManager = {
  entities: Entity[];
  nextEntityId: number;
  createEntity(): Entity;
  getEntitiesByTag(tag: string): Entity[];
  destroyEntity(entityId: number): void;
};

// システムマネージャー
export type SystemManager = {
  systems: System[];
  addSystem(system: System): void;
  update(deltaTime: number): void;
};

// システムの基本インターフェース
export interface System {
  update(entities: Entity[], deltaTime: number): void;
}

// 既存の型定義（後方互換性のため残す）
export interface Vector2 {
  x: number;
  y: number;
}

export interface GameObject {
  position: Vector2;
  velocity: Vector2;
  size: number;
  color: string;
  active: boolean;
}

export interface Player extends GameObject {
  health: number;
}

export interface Enemy extends GameObject {
  type: 'basic';
}

export interface Bullet extends GameObject {
  owner: 'player' | 'enemy';
}

export interface Star extends GameObject {
  brightness: number;
}

// Entityクラスのインポート（循環依存を避けるため型のみ）
import type { Entity } from './ecs/Entity';