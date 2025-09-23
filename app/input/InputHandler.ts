/**
 * ゲームの入力処理を管理するクラス
 */

import type { Vector2 } from '../types';
import type { Game } from '../core/Game';

export class InputHandler {
  private game: Game;
  private canvasRef: React.RefObject<HTMLCanvasElement>;

  constructor(game: Game, canvasRef: React.RefObject<HTMLCanvasElement>) {
    this.game = game;
    this.canvasRef = canvasRef;
  }

  // ====== 座標変換 ======
  public getCanvasCoordinates(
    e: React.MouseEvent | React.TouchEvent
  ): Vector2 | null {
    const rect = this.canvasRef.current?.getBoundingClientRect();
    if (!rect) return null;

    let clientX, clientY;
    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * 320; // GAME_WIDTH
    const y = ((clientY - rect.top) / rect.height) * 568; // GAME_HEIGHT
    return { x, y };
  }

  // ====== ポインター処理 ======
  public handlePointerStart = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    // ★★★ 修正：gameState を getGameState() で取得 ★★★
    if (this.game.getGameState() === 'gameOver') {
      this.resetGame();
      return;
    }
    const pos = this.getCanvasCoordinates(e);
    if (pos) {
      this.game.input.touching = true;
      this.game.input.mousePos = pos;
      this.game.input.shoot = true;
    }
  };

  public handlePointerEnd = () => {
    this.game.input.touching = false;
    this.game.input.shoot = false;
  };

  public handlePointerMove = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const pos = this.getCanvasCoordinates(e);
    if (pos) {
      this.game.input.mousePos = pos;
      this.game.input.touching = true;
    }
  };

  // ====== キーボード処理 ======
  public handleKeyDown = (e: KeyboardEvent) => {
    // ★★★ 修正：gameState を getGameState() で取得 ★★★
    if (this.game.getGameState() === 'gameOver') {
      if (e.code === 'Space') {
        this.resetGame();
        e.preventDefault();
      }
      return;
    }

    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.game.input.left = true;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.game.input.right = true;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.game.input.up = true;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.game.input.down = true;
        break;
      case 'Space':
        this.game.input.shoot = true;
        e.preventDefault();
        break;
    }
  };

  public handleKeyUp = (e: KeyboardEvent) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.game.input.left = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.game.input.right = false;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.game.input.up = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.game.input.down = false;
        break;
      case 'Space':
        this.game.input.shoot = false;
        break;
    }
  };

  // ====== ゲームリセット（Gameクラスに委譲） ======
  public resetGame = () => {
    this.game.reset();
  };
}