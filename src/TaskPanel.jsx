import { useState, useEffect } from "react";
import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

import { formatTime } from "./Utils.jsx";
import "./App.css";

export default function TaskPanel({ task, now, setTasks, setSelectedTask, updateTask }) {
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
    const end = session.stop ?? now;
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

  const isTaskRunning = (task) => task.sessions.some((session) => session.stop === null);

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setSelectedTask(null);
        }
      }}
    >
      <div
        className={`panel ${isTaskRunning(task) ? "running" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <h2>{task.title || "New task"}</h2>

          <div className="panel-header-buttons">
            <button onClick={() => removeTask(task.id)}>Remove</button>
            <button onClick={() => setSelectedTask(null)}>Close</button>
          </div>
        </div>

        <div className="panel-content">
          <div className="main-content">
            <h3>Status: {task.status}</h3>

            <h3>Title</h3>

            <input
              value={task.title}
              onChange={(e) => updateTask(task.id, "title", e.target.value)}
              placeholder="Enter title..."
            />

            <h3>Description</h3>

            <MDEditor
              value={task.description}
              onChange={(value) => updateTask(task.id, "description", value)}
              height={250}
              preview="edit"
            />
          </div>

          <aside className="sidebar">
            <h3>{formatTime(getTaskDuration(task))}</h3>

            <button
              onClick={() => (isTaskRunning(task) ? stopTimer(task.id) : startTimer(task.id))}
            >
              {isTaskRunning(task) ? "Stop" : "Start"}
            </button>

            <h4>Time entries</h4>

            <div className="time-entry-list">
              {task.sessions.map((session, index) => (
                <div key={index} className="time-entry">
                  <div>
                    <strong>Started:</strong>
                    <p>{new Date(session.start).toLocaleString()}</p>
                  </div>

                  <div>
                    <strong>Stopped:</strong>
                    <p>{session.stop ? new Date(session.stop).toLocaleString() : "Running..."}</p>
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
