'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Game } from './core/Game';
import { InputHandler } from './input/InputHandler';
import { GameLoop } from './core/GameLoop';

// ====== メインコンポーネント ======
export default function SpaceShooterGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>();
  const gameRef = useRef<Game | null>(null);
  const inputHandlerRef = useRef<InputHandler | null>(null);
  const gameLoopInstanceRef = useRef<GameLoop | null>(null);

  // UIに表示する状態のみを useState で管理
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'gameOver'>('playing');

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
      setScore,
      setHp,
      setGameState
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

  // ====== JSX ======
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      <div className="mb-4 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">
          🚀 スペースシューター
        </h1>
        <div className="text-sm text-gray-300">
          <p>WASD/矢印キー: 移動 | スペース/クリック: 射撃</p>
          <p>マウス: ポインター追跡 | タッチ: 移動・射撃</p>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={320}
        height={568}
        onMouseDown={handlePointerStart}
        onMouseUp={handlePointerEnd}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerEnd}
        onTouchStart={handlePointerStart}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerEnd}
        tabIndex={0}
        className="border-2 border-cyan-400 rounded-lg shadow-2xl cursor-crosshair touch-none focus:border-yellow-400 focus:outline-none bg-black"
        style={{
          maxWidth: '100%',
          height: 'auto',
          aspectRatio: '320/568',
          imageRendering: 'pixelated',
        }}
      />
      <div className="mt-4 text-center">
        <button
          onClick={handleResetGame}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg"
        >
          🔄 ゲームリセット
        </button>
      </div>
    </div>
  );
}