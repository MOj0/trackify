import { useState, useEffect, useCallback } from "react";
import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import { Ellipsis } from "lucide-react";

import { formatTime } from "../Utils.jsx";
import "../App.css";
import "../Task/TaskPanel.css";

export default function TaskPanel({
  tasks,
  task,
  setTasks,
  setSelectedTask,
  updateTask,
  showWarning,
}) {
  const [taskTitle, setTaskTitle] = useState(task.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [taskDuration, setTaskDuration] = useState(getTaskDuration(task));

  const isAnotherTaskRunning = (task) => {
    const runningTask = tasks.find(isTaskRunning);
    return runningTask && runningTask.id !== task.id;
  };

  function updateTask(id, field, value) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, [field]: value } : task)));
  }

  function removeTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));

    if (task.id === id) {
      setSelectedTask(null);
    }
  }

  function getSessionDuration(session) {
    const end = session.stop ?? Date.now();
    return end - session.start;
  }

  function getTaskDuration(task) {
    return task.sessions.reduce((total, session) => total + getSessionDuration(session), 0);
  }

  function startTimer(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              sessions: [
                // Prepend a new session to the beginning of the list
                {
                  start: Date.now(),
                  stop: null,
                },
                ...task.sessions,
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
              sessions: task.sessions.map((session) =>
                session.stop === null ? { ...session, stop: Date.now() } : session,
              ),
            }
          : task,
      ),
    );
  }

  const isTaskRunning = (task) => task.sessions.some((session) => session.stop === null);

  const isTaskRunningCallback = useCallback(() => {
    return (task) => task.sessions.some((session) => session.stop === null);
  }, [task]);

  useEffect(() => {
    if (!isTaskRunningCallback()) return;

    const getSessionDuration = (session, now) => {
      const end = session.stop ?? now;
      return end - session.start;
    };

    const getTaskDuration = (task, now) => {
      return task.sessions.reduce((total, session) => total + getSessionDuration(session, now), 0);
    };

    const computeElapsedMsInterval = setInterval(() => {
      const now = Date.now();
      const elapsedMs = getTaskDuration(task, now);

      setTaskDuration(elapsedMs);
    }, 100);

    return () => clearInterval(computeElapsedMsInterval);
  }, [task, isTaskRunningCallback]);

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          updateTask(task.id, "title", taskTitle);
          setSelectedTask(null);
        }
      }}
    >
      <div
        className={`panel ${isTaskRunning(task) ? "running" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <input
            className="task-title-input"
            type="text"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateTask(task.id, "title", taskTitle);
                e.target.blur();
              }
            }}
            onBlur={() => {
              updateTask(task.id, "title", taskTitle);
            }}
            placeholder="Enter title..."
          />

          <button className="column-menu-button" onClick={() => setMenuOpen(!menuOpen)}>
            <Ellipsis size={20} />
          </button>

          {menuOpen && (
            <div className="column-menu">
              <button className="panel-header-button" onClick={() => removeTask(task.id)}>
                Remove
              </button>
            </div>
          )}
        </div>

        <div className="panel-content">
          <MDEditor
            className="task-description-editor"
            value={task.description}
            onChange={(value) => updateTask(task.id, "description", value)}
            preview="edit"
            height="97%"
            visibleDragbar={false}
          />

          <aside className="sidebar">
            <h3>{formatTime(taskDuration)}</h3>

            <button
              onClick={() => {
                if (!isAnotherTaskRunning(task)) {
                  (isTaskRunning(task) ? stopTimer : startTimer)(task.id);
                } else {
                  showWarning("Another task is already in progress");
                }
              }}
            >
              {isTaskRunning(task) ? "Stop" : "Start"}
            </button>

            <h4>Time entries</h4>

            <div className="time-entry-list">
              {task.sessions.map((session, index) => (
                <div key={index} className="time-entry">
                  <div>
                    <strong>Started:</strong>
                    <p>{new Date(session.start).toLocaleString("sl-SI")}</p>
                  </div>

                  <div>
                    <strong>Stopped:</strong>
                    <p>
                      {session.stop ? new Date(session.stop).toLocaleString("sl-SI") : "Running..."}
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
  );
}
