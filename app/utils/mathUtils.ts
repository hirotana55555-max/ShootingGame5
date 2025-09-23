/**
 * 数学関連のユーティリティ関数
 */

/**
 * 値を指定された最小値と最大値の範囲内に制限します
 * @param v - 制限対象の値
 * @param min - 最小値
 * @param max - 最大値
 * @returns 制限された値
 */
export const clamp = (v: number, min: number, max: number): number => 
  Math.max(min, Math.min(max, v));

/**
 * 2点間のユークリッド距離を計算します
 * @param a - 始点ベクトル
 * @param b - 終点ベクトル
 * @returns 2点間の距離
 * @example
 * distance({x: 0, y: 0}, {x: 3, y: 4}) // 5
 */
export const distance = (a: Vector2, b: Vector2): number =>
  Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);