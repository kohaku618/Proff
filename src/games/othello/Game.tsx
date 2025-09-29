// ゲーム全体の管理

import { useState, useMemo, useEffect, useCallback } from "react";
import Board from './Board';

// マスの状態を定義（0: 空, 1: 黒, 2: 白）
export type CellState = 0 | 1 | 2;
export type BoardState = CellState[][];

// 初期盤面を定数化
const initialBoard: BoardState = [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 2, 1, 0, 0, 0],
    [0, 0, 0, 1, 2, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
];

// 石をひっくり返すロジックを独立化
const getFlippableTiles = (board: BoardState, row: number, col: number, player: 1 | 2) => {
    // すでに石がある or 盤面外なら空のリストを返す
    if (board[row]?.[col] !== 0) {
        return [];
    }

    // 8方向のチェック（上下右左 + 斜め*4）
    const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1], [1, 0], [1, 1],
    ];
    const opponent = player === 1 ? 2 :1;
    const tilesToFlip: [number, number][] = [];

    // 8方向をループチェック
    for (const [dr, dc] of directions) {
        let r = row + dr;
        let c = col + dc;
        const potentialFlips: [number, number][] = [];

        // 盤面の内側かつ隣が相手の石であるとき進む
        while (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] === opponent) {
                potentialFlips.push([r, c]);
                r += dr;
                c += dc;
            }
            
        // 進んだ先に自分の石がある＝＞挟んだ石はひっくり返る
        if (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] === player) {
                tilesToFlip.push(...potentialFlips);
            }
    }
    return tilesToFlip;
}

// 盤面の価値を設定（AI用）
const positionScores = [
  [120, -20, 20,  5,  5, 20, -20, 120],
  [-20, -40, -5, -5, -5, -5, -40, -20],
  [ 20,  -5, 15,  3,  3, 15,  -5,  20],
  [  5,  -5,  3,  3,  3,  3,  -5,   5],
  [  5,  -5,  3,  3,  3,  3,  -5,   5],
  [ 20,  -5, 15,  3,  3, 15,  -5,  20],
  [-20, -40, -5, -5, -5, -5, -40, -20],
  [120, -20, 20,  5,  5, 20, -20, 120],
];

const Game = () => {
    // 盤面の履歴を配列として管理
    const [history, setHistory] = useState<BoardState[]>([initialBoard]);

    // 現在の手数を管理
    const [currentMove, setCurrentMove] = useState(0);

    // ゲームモード管理(pvp or pve)
    const [gameMode, setGameMode] = useState<'pvp' | 'pve'>('pvp');

    // AIの難易度を管理
    const [aiDifficulty, setAiDifficulty] = useState<'easy' | 'normal' | 'hard'>('easy');

    // 履歴と手数から現在の盤面とプレイヤーを算出
    const board = history[currentMove];
    const currentPlayer = currentMove % 2 === 0 ? 1 : 2;

    // ゲームが終了したか管理する状態
    const [isGameOver, setIsGameOver] = useState(false);

    // useMemoを使いboardが変更されたときにスコアを再計算する
    const score = useMemo(() => {
        return board.flat().reduce(
            (acc, cell) => {
                if (cell === 1) acc.black++;
                else if (cell === 2) acc.white++;
                return acc;
            },
            { black: 0, white: 0}
        );
    }, [board]);

    // 現プレイヤーが置ける場所のリストを計算する
    const validMoves = useMemo(() => {
        // ゲームオーバーの時や最新の手を見ていないときはヒント不要
        if (isGameOver) return [];

        const moves: [number, number][] = [];
        // 盤面のマスをチェック
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                // そのマスに置くとひっくり返るかの判定
                if (getFlippableTiles(board, r, c, currentPlayer).length > 0) {
                    moves.push([r,c]);
                }
            }
        }
        return moves;
    }, [board, currentPlayer, isGameOver]);

    // マスがクリックされたとき
    const handleClick = useCallback((row: number, col:number, isFromAI: boolean = false) => {
        // --- ルールチェック ---
        if (isGameOver) return;

        // AIのターン中人間のクリックを規制
        if (!isFromAI && gameMode === 'pve' && currentPlayer === 2) return;

        // 石を置けるのか、ひっくり返すのかを判定する（上記の関数を呼び出し）
        const tilesToFlip  = getFlippableTiles(board, row, col, currentPlayer);

        // ひっくり返せる石がないときはその手は無効
        if (tilesToFlip.length === 0) {
            return;
        }

        // --- 盤面の更新 ---
        const newBoard = board.map(r => [...r]);
        // クリックした場所に新たな石を配置
        newBoard[row][col] = currentPlayer;
        // ひっくり返すリストにある石をすべて自分の色に変換
        tilesToFlip.forEach(([r, c]) => {
            newBoard[r][c] = currentPlayer;
        });

        // 一手戻した場合履歴を切り取る
        const newHistory = history.slice(0, currentMove + 1);
        // 切り取った履歴に新しい盤面を追加
        setHistory([...newHistory, newBoard]);
        // 手数を新しい履歴の最後に更新
        setCurrentMove(newHistory.length);
    }, [gameMode, isGameOver, board, history, currentMove, currentPlayer]);

    // ターンのたびにパスやゲーム終了を自動でチェック
    useEffect(() => {
        // 最新の手でないときやゲーム終了時は何も行わない
        if (isGameOver || history.length - 1 !== currentMove) return; 

        // 現在のプレイヤーが置ける場所があるかチェック
        const canCurrentPlayerMove = board.flat().some((_cell, i) =>
            getFlippableTiles(board, Math.floor(i / 8), i % 8, currentPlayer).length > 0
        );

        if (!canCurrentPlayerMove) {
            const opponent = currentPlayer === 1 ? 2 : 1;
            // 相手が置ける場所があるかチェック
            const canOpponentMove = board.flat().some((_cell, i) =>
                getFlippableTiles(board, Math.floor(i / 8), i % 8, opponent).length > 0
            );

            if (canOpponentMove) {
                // 相手だけおけるならパス
                alert((currentPlayer === 1 ? '黒' : '白') + 'は置ける場所がないためパスになります。');
                // パスの場合次の手を履歴に追加
                setHistory(prevHistory => [...prevHistory, board]); // 盤面変えずに手番を追加
                setCurrentMove(move => move + 1);
            } else {
                // どちらも置けないならゲーム終了
                setIsGameOver(true);
            }
        }
    }, [board, currentPlayer, isGameOver, history, currentMove]);

    // AIの思考ルーチンの設定(easy,normal,hard)
    useEffect(() => {
        if (isGameOver || gameMode !== 'pve' || currentPlayer !== 2 || validMoves.length === 0) {
            return;
        }

        const timer = setTimeout(() => {
            let bestMove: [number, number];

            switch (aiDifficulty) {
                case 'normal':{
                    // 最も多くの石を裏返すように置ける場所を選択
                    const movesWithScores = validMoves.map(move => {
                        const flipCount = getFlippableTiles(board, move[0], move[1], 2).length;
                        return { move, flipCount };
                    });
                    movesWithScores.sort((a, b) => b.flipCount - a.flipCount);
                    bestMove = movesWithScores[0].move;
                    break;}
                case 'hard':{
                    // 最も価値の高い位置における場所を選択
                    const movesWithPosScores = validMoves.map(move => {
                        const posScore = positionScores[move[0]][move[1]];
                        return { move, posScore };
                    });
                    movesWithPosScores.sort((a, b) => b.posScore - a.posScore);
                    bestMove  = movesWithPosScores[0].move;
                    break;}
                default:
                    // ランダムに石を置く場所を選択
                    bestMove = validMoves[Math.floor(Math.random() * validMoves.length)];
                    break;
            }

            handleClick(bestMove[0], bestMove[1], true);
        }, 500);

        return () => clearTimeout(timer);
    }, [currentPlayer, gameMode, validMoves, isGameOver, history, aiDifficulty, board, handleClick]);

    // ゲームをリセットする関数
    const handleNewGame = () => {
        setHistory([initialBoard]);
        setCurrentMove(0);
        setIsGameOver(false);
    };

    // 一手戻す関数
    const handleUndo = () => {
        if (currentMove > 0) {
            setIsGameOver(false); // ゲームオーバー状態の解除
            setCurrentMove(move => move - 1);
        }
    }

    // 勝者を判定する
    const winner = score.black === score.white ? 'Draw' : score.black > score.white ? '⚫️ Black' : '⚪️ White';

    return (
        <div className="game">
            {/* Boardコンポーネントに盤面データ(board),handleClickを渡す */}
            <Board board={board} handleClick={handleClick} validMoves={validMoves} />

            {/* 現在のプレイヤーを表示する部分 */}
            <div className="info">
                <h2>Score: ⚫️ Black {score.black} - ⚪️ White {score.white}</h2>

                {/*ゲーム終了時とプレイ中で表示を切り替える*/}
                {isGameOver ? (
                    <h2>Game Over! Winner: {winner}</h2>
                ) : (
                    <h2>Current Player: {currentPlayer === 1 ? '⚫️ Black' : '⚪️ White'}</h2>
                )}
                {/* ゲームモード選択ボタン */}
                <div style={{ margin: '10px 0'  }}>
                    <button onClick={() => { setGameMode('pvp'); handleNewGame(); }}>PvP</button>
                    <button onClick={() => { setGameMode('pve'); handleNewGame(); }} style={{marginLeft: '10px' }}>PvE</button>
                </div>
                {/* PvE選択時難易度変更ボタンを表示 */}
                {gameMode === 'pve' && (
                    <div style={{margin: '10px 0'}}>
                        Difficulty:
                        <button onClick={() => setAiDifficulty('easy')} disabled={aiDifficulty === 'easy'}>Easy</button>
                        <button onClick={() => setAiDifficulty('normal')} disabled={aiDifficulty === 'normal'}>Normal</button>
                        <button onClick={() => setAiDifficulty('hard')} disabled={aiDifficulty === 'hard'}>Hard</button>
                    </div>
                )}
                {/*リセットボタン*/}
                <button onClick={handleNewGame} style={{marginTop: '20px', padding: '10px 20px'}}>New Game</button>
                {/* Undoボタン */}
                <button onClick={handleUndo} disabled={currentMove === 0} style={{marginTop: '20px', marginLeft: '10px', padding: '10px 20px'}}>Undo</button>
            </div>
        </div>
    );
}

export default Game;
