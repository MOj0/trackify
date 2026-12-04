import { useState } from "react";

import TaskBoard from "./Task/TaskBoard";
import Navbar from "./Navbar/Navbar";
import { MakeTask, CreateMockTasks } from "./Task/Task";

import "./App.css";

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
