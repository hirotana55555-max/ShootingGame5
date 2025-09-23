/**
 * ゲームの状態を管理するストア（修正版）
 */

import { useState, useEffect } from 'react';
import type { Game } from '../core/Game';

export interface GameState {
  score: number;
  hp: number;
  gameState: 'playing' | 'gameOver';
}

export function useGameStore(game: Game | null) {
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'gameOver'>('playing');

  // ゲームの状態とストアの状態を同期
  useEffect(() => {
    if (!game) return;

    // 初期状態を設定（ゲッターメソッドを使用）
    setScore(game.getScore());
    setHp(game.getHp());
    setGameState(game.getGameState());

    // ゲームの状態が変更されたときにストアを更新（ポーリング）
    const interval = setInterval(() => {
      setScore(prev => {
        const currentScore = game.getScore();
        return currentScore !== prev ? currentScore : prev;
      });
      setHp(prev => {
        const currentHp = game.getHp();
        return currentHp !== prev ? currentHp : prev;
      });
      setGameState(prev => {
        const currentGameState = game.getGameState();
        return currentGameState !== prev ? currentGameState : prev;
      });
    }, 16); // 約60fps

    return () => clearInterval(interval);
  }, [game]);

  return {
    score,
    hp,
    gameState,
    setScore,
    setHp,
    setGameState
  };
}