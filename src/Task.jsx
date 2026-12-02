import { useState, useEffect } from "react";
import { formatTime } from "./Utils.jsx";
import "./App.css";

export default function Task({ task, setSelectedTask, now, setTasks }) {
  function getSessionDuration(session) {
    const end = session.stop ?? now;
    return end - session.start;
  }

  function getTaskDuration(task) {
    return task.sessions.reduce((total, session) => total + getSessionDuration(session), 0);
  }

  function handleDragStart(e, taskId) {
    e.dataTransfer.setData("taskId", taskId);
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
      className={`task-card ${isTaskRunning(task) ? "running" : ""}`}
      draggable
      onDragStart={(e) => handleDragStart(e, task.id)}
    >
      <button onClick={() => setSelectedTask(task.id)}>{task.title || "New task"}</button>

      <span>{formatTime(getTaskDuration(task))}</span>

      <button onClick={() => (isTaskRunning(task) ? stopTimer(task.id) : startTimer(task.id))}>
        {isTaskRunning(task) ? "Stop" : "Start"}
      </button>
    </div>
  );
}

export const MakeTask = (status) => {
  return {
    id: crypto.randomUUID(),
    title: "",
    description: "",
    sessions: [],
    status: status,
  };
};

export function CreateMockTasks() {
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
    // {
    //   id: "task-2",
    //   title: "Terrain generation",
    //   description: "",
    //   status: "todo",
    //   sessions: [
    //     {
    //       start: date(20, 10),
    //       stop: date(29, 11, 15),
    //     },
    //   ],
    // },
    // {
    //   id: "task-2",
    //   title: "Terrain generation",
    //   description: "",
    //   status: "todo",
    //   sessions: [
    //     {
    //       start: date(21, 10),
    //       stop: date(29, 11, 15),
    //     },
    //   ],
    // },
    // {
    //   id: "task-2",
    //   title: "Terrain generation",
    //   description: "",
    //   status: "todo",
    //   sessions: [
    //     {
    //       start: date(22, 10),
    //       stop: date(29, 11, 15),
    //     },
    //   ],
    // },
    // {
    //   id: "task-2",
    //   title: "Terrain generation",
    //   description: "",
    //   status: "todo",
    //   sessions: [
    //     {
    //       start: date(23, 10),
    //       stop: date(29, 11, 15),
    //     },
    //   ],
    // },
    // {
    //   id: "task-2",
    //   title: "Terrain generation",
    //   description: "",
    //   status: "todo",
    //   sessions: [
    //     {
    //       start: date(24, 10),
    //       stop: date(29, 11, 15),
    //     },
    //   ],
    // },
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
