import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import OthelloPage from './pages/OthelloPage';
import './App.css';

function App() {
  return (
    <>
      <header>
        <h1>MYGAME</h1>
        <nav>
          <Link to="/">Home</Link> | <Link to="/othello">Othello</Link>
        </nav>
      </header>

      <hr />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/othello" element={<OthelloPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
