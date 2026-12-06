import { useState, useRef } from "react";

import TaskBoard from "./Task/TaskBoard";
import Navbar from "./Navbar/Navbar";
import Toast from "./Toast";

import { MakeTask, CreateMockTasks } from "./Task/Task";

import "./App.css";

export default function App() {
  const [title, setTitle] = useState("Cool project");
  const [background, setBackground] = useState(localStorage.getItem("app-background") || "");
  const fileHandle = useRef(null);
  const [toast, setToast] = useState(null);

  const [tasks, setTasks] = useState([]);
  // const [tasks, setTasks] = useState([MakeTask()]);
  // const [tasks, setTasks] = useState(CreateMockTasks);

  const [columns, setColumns] = useState([
    { id: "to-do", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "done", title: "Done" },
  ]);

  function showWarning(message) {
    setToast({ message, type: "warning" });
  }

  function showInfo(message) {
    setToast({ message, type: "info" });
  }

  return (
    <div
      className="app"
      style={{
        backgroundImage: background ? `url("${background}")` : "none",
      }}
    >
      <Navbar
        title={title}
        setTitle={setTitle}
        background={background}
        setBackground={setBackground}
        tasks={tasks}
        setTasks={setTasks}
        columns={columns}
        setColumns={setColumns}
        fileHandle={fileHandle}
        showInfo={showInfo}
      />

      <TaskBoard
        projectTitle={title}
        setProjectTitle={setTitle}
        tasks={tasks}
        setTasks={setTasks}
        columns={columns}
        setColumns={setColumns}
        fileHandle={fileHandle}
        showInfo={showInfo}
        showWarning={showWarning}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
