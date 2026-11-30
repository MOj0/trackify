import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [now, setNow] = useState(() => Date.now());
  const [tasks, setTasks] = useState([
    {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      sessions: [],
    },
  ]);
  const [selectedTask, setSelectedTask] = useState(null);

  const hasRunningTasks = tasks.some((task) =>
    task.sessions.some((session) => session.stop === null),
  );

  useEffect(() => {
    if (!hasRunningTasks) return;

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 100);

    return () => clearInterval(interval);
  }, [hasRunningTasks]);

  function startTimer(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              sessions: [
                ...task.sessions,
                {
                  start: Date.now(),
                  stop: null,
                },
              ],
            }
          : task,
      ),
    );
  }

  function stopTimer(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              sessions: task.sessions.map((session, index) =>
                index === task.sessions.length - 1 && session.stop === null
                  ? { ...session, stop: Date.now() }
                  : session,
              ),
            }
          : task,
      ),
    );
  }

  function resetTimer(id) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, sessions: [] } : task)));
  }

  function getSessionDuration(session) {
    const end = session.stop ?? now;
    return end - session.start;
  }

  function getTaskDuration(task) {
    return task.sessions.reduce((total, session) => total + getSessionDuration(session), 0);
  }

  function getElapsedMs(task) {
    if (task.startedAt === null) {
      return task.elapsedMs;
    }

    return task.elapsedMs + Date.now() - task.startedAt;
  }

  function addTask() {
    const newTask = {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      sessions: [],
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

  function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
  }

  const activeTask = tasks.find((task) => task.id === selectedTask);
  const totalElapsedMs = tasks.reduce((total, task) => total + getTaskDuration(task), 0);

  return (
    <section id="center">
      <h1>{formatTime(totalElapsedMs)}</h1>

      {tasks.map((task) => (
        <div key={task.id}>
          <button onClick={() => setSelectedTask(task.id)}>
            {task.title || "New task"} — {formatTime(getTaskDuration(task))}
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
                <h3>{formatTime(getTaskDuration(activeTask))}</h3>

                <button
                  onClick={() =>
                    activeTask.sessions.some((s) => s.stop === null)
                      ? stopTimer(activeTask.id)
                      : startTimer(activeTask.id)
                  }
                >
                  {activeTask.sessions.some((s) => s.stop === null) ? "Stop" : "Start"}
                </button>

                <button onClick={() => resetTimer(activeTask.id)}>Reset history</button>

                <h4>Time entries</h4>

                <div className="time-entry-list">
                  {activeTask.sessions.map((session, index) => (
                    <div key={index} className="time-entry">
                      <div>
                        <strong>Started:</strong>
                        <p>{new Date(session.start).toLocaleString()}</p>
                      </div>

                      <div>
                        <strong>Stopped:</strong>
                        <p>
                          {session.stop ? new Date(session.stop).toLocaleString() : "Running..."}
                        </p>
                      </div>

                      <div>
                        <strong>Duration:</strong>
                        <p>{formatTime(getSessionDuration(session))}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
