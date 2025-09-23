/**
 * ゲームループを管理するクラス
 */

import type { Game } from './Game';
import type { Dispatch, SetStateAction } from 'react';

export class GameLoop {
  private game: Game;
  private canvasRef: React.RefObject<HTMLCanvasElement>;
  private gameLoopRef: React.MutableRefObject<number | undefined>;
  private setScore: Dispatch<SetStateAction<number>>;
  private setHp: Dispatch<SetStateAction<number>>;
  private setGameState: Dispatch<SetStateAction<'playing' | 'gameOver'>>;

  constructor(
    game: Game,
    canvasRef: React.RefObject<HTMLCanvasElement>,
    gameLoopRef: React.MutableRefObject<number | undefined>,
    setScore: Dispatch<SetStateAction<number>>,
    setHp: Dispatch<SetStateAction<number>>,
    setGameState: Dispatch<SetStateAction<'playing' | 'gameOver'>>
  ) {
    this.game = game;
    this.canvasRef = canvasRef;
    this.gameLoopRef = gameLoopRef;
    this.setScore = setScore;
    this.setHp = setHp;
    this.setGameState = setGameState;
  }

  // ====== ゲームループ ======
  public start() {
    const loop = () => {
      const canvas = this.canvasRef.current;
      if (!canvas) {
        this.gameLoopRef.current = requestAnimationFrame(loop);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        this.gameLoopRef.current = requestAnimationFrame(loop);
        return;
      }

      // ゲームロジックを更新
      this.game.update();

      // UIに表示する状態を同期
      if (this.game.score !== undefined) this.setScore(this.game.score);
      if (this.game.hp !== undefined) this.setHp(this.game.hp);
      if (this.game.gameState !== undefined) this.setGameState(this.game.gameState);

      // 描画
      this.game.render(ctx);

      this.gameLoopRef.current = requestAnimationFrame(loop);
    };

    this.gameLoopRef.current = requestAnimationFrame(loop);
  }

  // ====== 停止 ======
  public stop() {
    if (this.gameLoopRef.current) {
      cancelAnimationFrame(this.gameLoopRef.current);
    }
  }
}