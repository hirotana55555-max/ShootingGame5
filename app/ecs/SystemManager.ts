/**
 * ECSのシステムを管理するマネージャー
 */

import type { Entity } from './Entity';
import type { System } from '../types';

export class SystemManager {
  private systems: System[] = [];

  // システムを追加
  public addSystem(system: System): void {
    this.systems.push(system);
  }

  // すべてのシステムを更新
  public update(entities: Entity[], deltaTime: number): void {
    for (const system of this.systems) {
      system.update(entities, deltaTime);
    }
  }

  // システムを取得
  public getSystems(): System[] {
    return this.systems;
  }
}