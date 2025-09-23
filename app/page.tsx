'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Game } from './core/Game';
import { InputHandler } from './input/InputHandler';

// ====== メインコンポーネント ======
export default function SpaceShooterGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>();
  const gameRef = useRef<Game | null>(null);
  const inputHandlerRef = useRef<InputHandler | null>(null);

  // UIに表示する状態のみを useState で管理
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(3);
  const [gameState, setGameState] = useState<'playing' | 'gameOver'>('playing');

  // ゲームループ
  const loop = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      gameLoopRef.current = requestAnimationFrame(loop);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx || !gameRef.current) {
      gameLoopRef.current = requestAnimationFrame(loop);
      return;
    }

    // ゲームロジックを更新
    gameRef.current.update();

    // UIに表示する状態を同期
    if (score !== gameRef.current.score) setScore(gameRef.current.score);
    if (hp !== gameRef.current.hp) setHp(gameRef.current.hp);
    if (gameState !== gameRef.current.gameState)
      setGameState(gameRef.current.gameState);

    // 描画
    gameRef.current.render(ctx);

    gameLoopRef.current = requestAnimationFrame(loop);
  };

  // ゲームの初期化とループ開始（入力ハンドラーも同時に初期化）
  useEffect(() => {
    gameRef.current = new Game();
    inputHandlerRef.current = new InputHandler(gameRef.current, canvasRef);

    gameLoopRef.current = requestAnimationFrame(loop);

    // キーボードイベント
    window.addEventListener('keydown', inputHandlerRef.current.handleKeyDown);
    window.addEventListener('keyup', inputHandlerRef.current.handleKeyUp);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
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
        onMouseDown={handlePointerStart}        // ← 関数でラップ
        onMouseUp={handlePointerEnd}            // ← 関数でラップ
        onMouseMove={handlePointerMove}         // ← 関数でラップ
        onMouseLeave={handlePointerEnd}         // ← 関数でラップ
        onTouchStart={handlePointerStart}       // ← 関数でラップ
        onTouchMove={handlePointerMove}         // ← 関数でラップ
        onTouchEnd={handlePointerEnd}           // ← 関数でラップ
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
          onClick={handleResetGame}             // ← 関数でラップ
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg"
        >
          🔄 ゲームリセット
        </button>
      </div>
    </div>
  );
}