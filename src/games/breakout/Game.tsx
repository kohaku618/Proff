import { useState } from 'react';

const GAME_WIDTH = 600;
const GAME_HEIGTH = 400;

const Game = () => {
    // バーの位置を管理
    const [paddleX, setPaddleX] = useState(250);
    // ボールの位置を管理
    const [ball, setBall] = useState({ x: 300, y : 200});

    return (
        // ゲーム画面の設定
        <div
            className='game-area'
            style={{
                width: GAME_WIDTH,
                height: GAME_HEIGTH,
            }}
        >
            {/* バー */}
            <div
                className='paddle'
                style={{
                    left: paddleX,
                }}
            />
            {/* ボール */}
            <div
                className='ball'
                style={{
                    left: ball.x,
                    top: ball.y,
                }}
            />
        </div>
    );
};

export default Game;
