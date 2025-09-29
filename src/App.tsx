import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import OthelloPage from './pages/OthelloPage';
import BreakoutPage from './pages/BreakoutPage';
import './App.css';

function App() {
  return (
    <>
      <header>
        <h1>MYGAME</h1>
        <nav>
          <Link to="/">Home</Link> | <Link to="/othello">Othello</Link> | <Link to="/breakout">Breakout</Link>
        </nav>
      </header>

      <hr />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/othello" element={<OthelloPage />} />
          <Route path="/breakout" element={<BreakoutPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
