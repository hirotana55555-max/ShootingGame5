'use client';

import React, { useRef, useEffect } from 'react';
import { Game } from './core/Game';
import { InputHandler } from './input/InputHandler';
import { GameLoop } from './core/GameLoop';
import GameComponent from './components/GameComponent';
import { useGameStore } from './store/GameStore';

// ====== メインコンポーネント ======
export default function SpaceShooterGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>();
  const gameRef = useRef<Game | null>(null);
  const inputHandlerRef = useRef<InputHandler | null>(null);
  const gameLoopInstanceRef = useRef<GameLoop | null>(null);

  // ストアから状態を取得
  const { score, hp, gameState } = useGameStore(gameRef.current);

  // ゲームの初期化とループ開始
  useEffect(() => {
    // ゲームと入力ハンドラーの初期化
    gameRef.current = new Game();
    inputHandlerRef.current = new InputHandler(gameRef.current, canvasRef);

    // ゲームループの初期化
    gameLoopInstanceRef.current = new GameLoop(
      gameRef.current,
      canvasRef,
      gameLoopRef,
      () => {}, // setScore（不要：ストアが自動同期）
      () => {}, // setHp（不要：ストアが自動同期）
      () => {}  // setGameState（不要：ストアが自動同期）
    );
    gameLoopInstanceRef.current.start();

    // キーボードイベント
    window.addEventListener('keydown', inputHandlerRef.current.handleKeyDown);
    window.addEventListener('keyup', inputHandlerRef.current.handleKeyUp);

    return () => {
      // ゲームループ停止
      if (gameLoopInstanceRef.current) {
        gameLoopInstanceRef.current.stop();
      }
      // イベントリスナー削除
      if (inputHandlerRef.current) {
        window.removeEventListener('keydown', inputHandlerRef.current.handleKeyDown);
        window.removeEventListener('keyup', inputHandlerRef.current.handleKeyUp);
      }
    };
  }, []);

  // ====== イベントハンドラー（常に最新の inputHandlerRef.current を参照） ======
  const handlePointerStart = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    inputHandlerRef.current?.handlePointerStart(e);
  };

  const handlePointerEnd = () => {
    inputHandlerRef.current?.handlePointerEnd();
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    inputHandlerRef.current?.handlePointerMove(e);
  };

  const handleResetGame = () => {
    inputHandlerRef.current?.resetGame();
  };

  // ====== コンポーネント表示 ======
  return (
    <GameComponent
      canvasRef={canvasRef}
      handlePointerStart={handlePointerStart}
      handlePointerEnd={handlePointerEnd}
      handlePointerMove={handlePointerMove}
      handleResetGame={handleResetGame}
    />
  );
}