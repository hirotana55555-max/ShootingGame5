'use client';

import React from 'react';

interface GameComponentProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  handlePointerStart: (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => void;
  handlePointerEnd: () => void;
  handlePointerMove: (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => void;
  handleResetGame: () => void;
}

export default function GameComponent({
  canvasRef,
  handlePointerStart,
  handlePointerEnd,
  handlePointerMove,
  handleResetGame,
}: GameComponentProps) {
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