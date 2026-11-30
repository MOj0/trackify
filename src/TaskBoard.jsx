import { useState, useEffect } from "react";

import "./App.css";
import DailySummary from "./DailySummary.jsx";
import { formatTime } from "./Utils.jsx";
import Task from "./Task.jsx";
import { MakeTask } from "./Task.jsx";
import TaskPanel from "./TaskPanel.jsx";

export default function TaskBoard({ tasks, setTasks }) {
  const [now, setNow] = useState(() => Date.now());
  const [selectedTask, setSelectedTask] = useState(null);

  const columns = [
    { id: "todo", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "done", title: "Done" },
  ];

  const isTaskRunning = (task) => task.sessions.some((session) => session.stop === null);
  const hasRunningTasks = tasks.some(isTaskRunning);

  useEffect(() => {
    if (!hasRunningTasks) return;

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 100);

    return () => clearInterval(interval);
  }, [hasRunningTasks]);

  function handleDrop(e, status) {
    e.preventDefault();

    const taskId = e.dataTransfer.getData("taskId");

    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, status } : task)));
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  function getSessionDuration(session) {
    const end = session.stop ?? now;
    return end - session.start;
  }

  function getTaskDuration(task) {
    return task.sessions.reduce((total, session) => total + getSessionDuration(session), 0);
  }

  function addTask() {
    setTasks((prev) => [...prev, MakeTask()]);
  }

  const activeTask = tasks.find((task) => task.id === selectedTask);
  const totalElapsedMs = tasks.reduce((total, task) => total + getTaskDuration(task), 0);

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
                <Task
                  key={task.id}
                  task={task}
                  now={now}
                  setSelectedTask={setSelectedTask}
                  setTasks={setTasks}
                />
              ))}
          </div>
        ))}
      </div>

      {activeTask && (
        <TaskPanel
          task={activeTask}
          now={now}
          setTasks={setTasks}
          setSelectedTask={setSelectedTask}
        />
      )}

      <button onClick={addTask}>+ Add task</button>

      <DailySummary tasks={tasks} now={now} />
    </section>
  );
}
