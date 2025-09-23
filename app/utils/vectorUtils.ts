/**
 * ベクトル関連のユーティリティ関数
 */

/**
 * 2次元ベクトルオブジェクトを生成します
 * @param x - X座標
 * @param y - Y座標
 * @returns Vector2オブジェクト {x, y}
 * @example
 * createVector2(10, 20) // { x: 10, y: 20 }
 */
export const createVector2 = (x: number, y: number): Vector2 => ({ x, y });