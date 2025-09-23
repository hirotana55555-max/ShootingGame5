/**
 * ECSのコンポーネントタイプ定義
 */

// 位置コンポーネント
export interface PositionComponent {
    x: number;
    y: number;
  }
  
  // 速度コンポーネント
  export interface VelocityComponent {
    x: number;
    y: number;
  }
  
  // サイズコンポーネント
  export interface SizeComponent {
    width: number;
    height: number;
  }
  
  // 外観コンポーネント
  export interface AppearanceComponent {
    color: string;
    active: boolean;
  }
  
  // プレイヤーコンポーネント
  export interface PlayerComponent {
    health: number;
  }
  
  // 敵コンポーネント
  export interface EnemyComponent {
    type: 'basic';
  }
  
  // 弾コンポーネント
  export interface BulletComponent {
    owner: 'player' | 'enemy';
  }
  
  // 星コンポーネント
  export interface StarComponent {
    brightness: number;
  }
  
  // タグコンポーネント（識別用）
  export interface TagComponent {
    tag: string; // 'player', 'enemy', 'bullet', 'star'
  }