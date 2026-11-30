import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  const [tasks, setTasks] = useState([
    {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      elapsedMs: 0,
      startedAt: null,
    },
  ]);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    if (!running) return;

    const startTime = Date.now() - seconds * 1000;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setSeconds(elapsed);
    }, 100);

    return () => clearInterval(interval);
  }, [running, seconds]);

  function addTask() {
    const newTask = {
      id: crypto.randomUUID(),
      title: "",
      description: "",
    };

    setTasks((prev) => [...prev, newTask]);
  }

  function removeTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));

    if (selectedTask === id) {
      setSelectedTask(null);
    }
  }

  function updateTask(id, field, value) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, [field]: value } : task)));
  }

  function formatTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
  }

  const activeTask = tasks.find((task) => task.id === selectedTask);

  return (
    <section id="center">
      <h1>{formatTime(seconds)}</h1>

      {tasks.map((task, index) => (
        <div key={task.id}>
          <button onClick={() => setSelectedTask(task.id)}>
            {task.title || `New task ${index + 1}`}
          </button>

          <button onClick={() => removeTask(task.id)}>Remove</button>
        </div>
      ))}

      <button onClick={addTask}>+ Add task</button>

      {activeTask && (
        <div className="overlay" onClick={() => setSelectedTask(null)}>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <h2>{activeTask.title || "New task"}</h2>

              <button onClick={() => setSelectedTask(null)}>Close</button>
            </div>

            <div className="panel-content">
              <div className="main-content">
                <h3>Title</h3>

                <input
                  value={activeTask.title}
                  onChange={(e) => updateTask(activeTask.id, "title", e.target.value)}
                  placeholder="Enter title..."
                />

                <h3>Description</h3>

                <textarea
                  value={activeTask.description}
                  onChange={(e) => updateTask(activeTask.id, "description", e.target.value)}
                  placeholder="Enter description..."
                />
              </div>

              <aside className="sidebar">
                <h3>Stopwatch</h3>

                <h2>{seconds}s</h2>

                <button onClick={() => setRunning((prev) => !prev)}>
                  {running ? "Stop" : "Start"}
                </button>

                <button
                  onClick={() => {
                    setRunning(false);
                    setSeconds(0);
                  }}
                >
                  Reset
                </button>
              </aside>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
