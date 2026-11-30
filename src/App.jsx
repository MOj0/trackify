import { useState, useEffect } from "react";
import TaskBoard from "./TaskBoard.jsx";
import BackgroundSettings from "./BackgroundSettings.jsx";
import "./App.css";

export default function App() {
  const [background, setBackground] = useState(localStorage.getItem("app-background") || "");

  return (
    <div
      className="app"
      style={{
        backgroundImage: background ? `url("${background}")` : "none",
      }}
    >
      <BackgroundSettings background={background} setBackground={setBackground} />

      <TaskBoard />
    </div>
  );
}
