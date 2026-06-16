import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LevelSelect from "@/pages/LevelSelect";
import GameBoard from "@/pages/GameBoard";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LevelSelect />} />
        <Route path="/game/:levelId" element={<GameBoard />} />
        <Route path="*" element={<LevelSelect />} />
      </Routes>
    </Router>
  );
}
