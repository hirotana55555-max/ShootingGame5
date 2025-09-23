/**
 * ゲームの状態を管理するストア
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

    // 初期状態を設定
    setScore(game.score);
    setHp(game.hp);
    setGameState(game.gameState);

    // ゲームの状態が変更されたときにストアを更新（ポーリング）
    const interval = setInterval(() => {
      setScore(prev => game.score !== prev ? game.score : prev);
      setHp(prev => game.hp !== prev ? game.hp : prev);
      setGameState(prev => game.gameState !== prev ? game.gameState : prev);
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