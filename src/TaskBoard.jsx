import { useState, useEffect } from "react";
import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

import "./App.css";

export default function TaskBoard() {
  const [now, setNow] = useState(() => Date.now());
  const [tasks, setTasks] = useState(createMockTasks);
  // const [tasks, setTasks] = useState([
  //   {
  //     id: crypto.randomUUID(),
  //     title: "",
  //     description: "",
  //     sessions: [],
  //     status: "todo",
  //   },
  // ]);
  const [selectedTask, setSelectedTask] = useState(null);

  const columns = [
    { id: "todo", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "done", title: "Done" },
  ];

  const hasRunningTasks = tasks.some(isTaskRunning);

  function isTaskRunning(task) {
    return task.sessions.some((session) => session.stop === null);
  }

  useEffect(() => {
    if (!hasRunningTasks) return;

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 100);

    return () => clearInterval(interval);
  }, [hasRunningTasks]);

  function handleDragStart(e, taskId) {
    e.dataTransfer.setData("taskId", taskId);
  }

  function handleDrop(e, status) {
    e.preventDefault();

    const taskId = e.dataTransfer.getData("taskId");

    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, status } : task)));
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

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

  function addTask() {
    const newTask = {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      sessions: [],
      status: "todo",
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

  const dailySummary = getDailySummary(tasks, now);

  return (
    <section id="center">
      <h1>{formatTime(totalElapsedMs)}</h1>

      <div className="board">
        {columns.map((column) => (
          <div
            key={column.id}
            className="column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <h2>{column.title}</h2>

            {tasks
              .filter((task) => task.status === column.id)
              .map((task) => (
                <div
                  key={task.id}
                  className={`task-card ${isTaskRunning(task) ? "running" : ""}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                >
                  <button onClick={() => setSelectedTask(task.id)}>
                    {task.title || "New task"}
                  </button>

                  <span>{formatTime(getTaskDuration(task))}</span>

                  <button
                    onClick={() => (isTaskRunning(task) ? stopTimer(task.id) : startTimer(task.id))}
                  >
                    {isTaskRunning(task) ? "Stop" : "Start"}
                  </button>
                </div>
              ))}
          </div>
        ))}
      </div>

      <button onClick={addTask}>+ Add task</button>

      <button onClick={() => exportTasks(tasks)}>Export tasks</button>

      <input
        type="file"
        accept=".json,application/json"
        onChange={(event) => {
          const file = event.target.files[0];

          if (file) {
            importTasks(file, setTasks);
          }

          event.target.value = "";
        }}
      />

      {activeTask && (
        <div className="overlay" onClick={() => setSelectedTask(null)}>
          <div
            className={`panel ${isTaskRunning(activeTask) ? "running" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="panel-header">
              <h2>{activeTask.title || "New task"}</h2>

              <div className="panel-header-buttons">
                <button
                  onClick={() => {
                    removeTask(activeTask.id);
                  }}
                >
                  Remove
                </button>

                <button onClick={() => setSelectedTask(null)}>Close</button>
              </div>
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

                <MDEditor
                  value={activeTask.description}
                  onChange={(value) => updateTask(activeTask.id, "description", value)}
                  height={250}
                  preview="edit"
                />
              </div>

              <aside className="sidebar">
                <h3>{formatTime(getTaskDuration(activeTask))}</h3>

                <button
                  onClick={() =>
                    isTaskRunning(activeTask) ? stopTimer(activeTask.id) : startTimer(activeTask.id)
                  }
                >
                  {isTaskRunning(activeTask) ? "Stop" : "Start"}
                </button>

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

      <div className="daily-summary">
        <h2>Daily Summary</h2>

        {dailySummary.length === 0 && <p>No recorded work yet.</p>}

        {dailySummary.map((day) => (
          <section key={day.dateKey} className="daily-summary-day">
            <h3>
              {day.date.toLocaleDateString(undefined, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </h3>

            {day.tasks.map(({ task, duration }) => (
              <div key={task.id} className="daily-summary-task">
                <span>{task.title || "New task"}</span>
                <span>{formatTime(duration)}</span>
              </div>
            ))}

            <div className="daily-summary-total">
              <strong>Total</strong>
              <strong>{formatTime(day.totalDuration)}</strong>
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function getDailySummary(tasks, now) {
  const days = new Map();

  for (const task of tasks) {
    for (const session of task.sessions) {
      const start = session.start;
      const end = session.stop ?? now;

      let current = new Date(start);
      current.setHours(0, 0, 0, 0);

      while (current.getTime() < end) {
        const dayStart = current.getTime();
        const nextDay = new Date(current);
        nextDay.setDate(nextDay.getDate() + 1);

        const dayEnd = nextDay.getTime();

        // Only count the part of the session belonging to this day.
        const duration = Math.max(0, Math.min(end, dayEnd) - Math.max(start, dayStart));

        if (duration > 0) {
          const dateKey = current.toLocaleDateString("en-CA");

          if (!days.has(dateKey)) {
            days.set(dateKey, {
              date: new Date(current),
              totalDuration: 0,
              tasks: new Map(),
            });
          }

          const day = days.get(dateKey);

          day.totalDuration += duration;
          day.tasks.set(task.id, (day.tasks.get(task.id) ?? 0) + duration);
        }

        current = nextDay;
      }
    }
  }

  return [...days.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([dateKey, day]) => ({
      dateKey,
      date: day.date,
      totalDuration: day.totalDuration,
      tasks: [...day.tasks.entries()].map(([taskId, duration]) => ({
        task: tasks.find((task) => task.id === taskId),
        duration,
      })),
    }));
}

function createMockTasks() {
  const date = (day, hour, minute = 0) => new Date(2026, 10, day, hour, minute).getTime();
  // Month is zero-based: 10 = November.

  return [
    {
      id: "task-1",
      title: "React project",
      description: "",
      status: "in-progress",
      sessions: [
        {
          start: date(28, 9),
          stop: date(28, 10, 20),
        },
        {
          start: date(29, 14),
          stop: date(29, 16, 30),
        },
      ],
    },
    {
      id: "task-2",
      title: "Terrain generation",
      description: "",
      status: "todo",
      sessions: [
        {
          start: date(29, 10),
          stop: date(29, 11, 15),
        },
      ],
    },
    {
      id: "task-3",
      title: "Overnight test",
      description: "",
      status: "done",
      sessions: [
        {
          start: date(28, 23),
          stop: date(29, 1),
        },
      ],
    },
  ];
}

function exportTasks(tasks) {
  const json = JSON.stringify(tasks, null, 2);

  const blob = new Blob([json], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "tasks.json";

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function importTasks(file, setTasks) {
  const reader = new FileReader();

  reader.onload = (event) => {
    try {
      const importedTasks = JSON.parse(event.target.result);

      if (!validateTasks(importedTasks)) {
        throw new Error("Invalid task data.");
      }

      setTasks(importedTasks);
    } catch (error) {
      alert("Could not import tasks: " + error.message);
    }
  };

  reader.onerror = () => {
    alert("Could not read the selected file.");
  };

  reader.readAsText(file);
}

function validateTasks(tasks) {
  if (!Array.isArray(tasks)) {
    return false;
  }

  return tasks.every((task) => {
    return (
      typeof task.id === "string" &&
      typeof task.title === "string" &&
      typeof task.description === "string" &&
      ["todo", "in-progress", "done"].includes(task.status) &&
      Array.isArray(task.sessions) &&
      task.sessions.every(
        (session) =>
          typeof session.start === "number" &&
          (session.stop === null || typeof session.stop === "number"),
      )
    );
  });
}
