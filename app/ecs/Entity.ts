/**
 * ECSのエンティティを表すクラス
 */

export class Entity {
    private id: number;
    private components: Map<string, any> = new Map();
    private alive: boolean = true;
  
    constructor(id: number) {
      this.id = id;
    }
  
    // コンポーネントを追加
    public addComponent<T>(componentType: string, component: T): void {
      this.components.set(componentType, component);
    }
  
    // コンポーネントを取得
    public getComponent<T>(componentType: string): T | undefined {
      return this.components.get(componentType) as T | undefined;
    }
  
    // コンポーネントが存在するか確認
    public hasComponent(componentType: string): boolean {
      return this.components.has(componentType);
    }
  
    // コンポーネントを削除
    public removeComponent(componentType: string): void {
      this.components.delete(componentType);
    }
  
    // エンティティIDを取得
    public getId(): number {
      return this.id;
    }
  
    // 生存状態を設定
    public setAlive(alive: boolean): void {
      this.alive = alive;
    }
  
    // 生存しているか確認
    public isAlive(): boolean {
      return this.alive;
    }
  
    // すべてのコンポーネントを取得
    public getComponents(): Map<string, any> {
      return this.components;
    }
  }