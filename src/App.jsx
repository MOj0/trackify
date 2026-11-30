import { useState } from "react";
import TaskBoard from "./TaskBoard.jsx";
import Navbar from "./Navbar.jsx";
import "./App.css";
import { MakeTask, CreateMockTasks } from "./Task.jsx";

export default function App() {
  const [background, setBackground] = useState(localStorage.getItem("app-background") || "");
  // const [tasks, setTasks] = useState([MakeTask()]);
  const [tasks, setTasks] = useState(CreateMockTasks);

  return (
    <div
      className="app"
      style={{
        backgroundImage: background ? `url("${background}")` : "none",
      }}
    >
      <Navbar background={background} setBackground={setBackground} tasks={tasks} />

      <TaskBoard tasks={tasks} setTasks={setTasks} />
    </div>
  );
}
