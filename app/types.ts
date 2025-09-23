/**
 * ゲーム全体で使用する型定義
 */

// 2次元ベクトル
export interface Vector2 {
    x: number;
    y: number;
  }
  
  // ゲームオブジェクトの基本型
  export interface GameObject {
    position: Vector2;
    velocity: Vector2;
    size: number;
    color: string;
    active: boolean;
  }
  
  // プレイヤー
  export interface Player extends GameObject {
    health: number;
  }
  
  // 敵
  export interface Enemy extends GameObject {
    type: 'basic';
  }
  
  // 弾
  export interface Bullet extends GameObject {
    owner: 'player' | 'enemy';
  }
  
  // 星（背景）
  export interface Star extends GameObject {
    brightness: number;
  }