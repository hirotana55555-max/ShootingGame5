/**
 * ゲーム状態管理を担当するシステムクラス（ECS第四歩）
 */

import type { Player, Enemy, Bullet, Star } from '../types';
import { GameFactory } from '../factory/GameFactory';

export class GameStateSystem {
  // ゲーム状態
  private score: number = 0;
  private hp: number = 3;
  private gameState: 'playing' | 'gameOver' = 'playing';

  // コンストラクタ
  constructor() {
    this.reset();
  }

  // スコアを取得
  public getScore(): number {
    return this.score;
  }

  // HPを取得
  public getHp(): number {
    return this.hp;
  }

  // ゲーム状態を取得
  public getGameState(): 'playing' | 'gameOver' {
    return this.gameState;
  }

  // スコアを設定
  public setScore(score: number): void {
    this.score = score;
  }

  // HPを設定
  public setHp(hp: number): void {
    this.hp = hp;
  }

  // ゲーム状態を設定
  public setGameState(gameState: 'playing' | 'gameOver'): void {
    this.gameState = gameState;
  }

  // スコアを加算
  public addScore(points: number): void {
    this.score += points;
  }

  // HPを減らす
  public reduceHp(amount: number): void {
    this.hp -= amount;
    if (this.hp <= 0) {
      this.gameState = 'gameOver';
    }
  }

  // ゲームがプレイ中かどうかを判定
  public isPlaying(): boolean {
    return this.gameState === 'playing';
  }

  // ゲームオーバーかどうかを判定
  public isGameOver(): boolean {
    return this.gameState === 'gameOver';
  }

  // ゲームをリセット
  public reset(): void {
    this.score = 0;
    this.hp = 3;
    this.gameState = 'playing';
  }

  // 現在の状態をオブジェクトとして取得
  public getState(): {
    score: number;
    hp: number;
    gameState: 'playing' | 'gameOver';
  } {
    return {
      score: this.score,
      hp: this.hp,
      gameState: this.gameState
    };
  }

  // 状態を更新（外部から状態を一括設定）
  public updateState(
    score: number, 
    hp: number, 
    gameState: 'playing' | 'gameOver'
  ): void {
    this.score = score;
    this.hp = hp;
    this.gameState = gameState;
  }
}