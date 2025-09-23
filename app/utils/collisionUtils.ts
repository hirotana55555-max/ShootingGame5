/**
 * 衝突判定関連のユーティリティ関数
 */

import { distance } from './mathUtils';
import type { GameObject } from '../types'; // ← page.tsxからではなくtypes.tsからインポート！

/**
 * 2つのゲームオブジェクトが衝突しているかを判定します
 * @param a - 最初のゲームオブジェクト
 * @param b - 2番目のゲームオブジェクト
 * @returns 衝突していればtrue、していなければfalse
 * @description 円形ヒットボックス（半径 = size/2）を使用した簡易衝突判定
 */
export const isColliding = (a: GameObject, b: GameObject): boolean =>
  distance(a.position, b.position) < (a.size + b.size) / 2;