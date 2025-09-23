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