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
 */
export const distance = (a: Vector2, b: Vector2): number =>
  Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

/**
 * 線形補間（Linear Interpolation）を行います
 * @param start - 開始値
 * @param end - 終了値
 * @param factor - 補間係数（0.0〜1.0）
 * @returns 補間された値
 * @example
 * lerp(0, 100, 0.5) // 50
 * lerp(10, 20, 0.3) // 13
 */
export const lerp = (start: number, end: number, factor: number): number =>
  start + (end - start) * factor;