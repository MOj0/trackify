import { useState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";

import "./App.css";
import DailySummary from "./DailySummary.jsx";
import { formatTime, toId } from "./Utils.jsx";
import Task from "./Task.jsx";
import { MakeTask } from "./Task.jsx";
import TaskPanel from "./TaskPanel.jsx";
import Toast from "./Toast.jsx";
import ColumnHeader from "./ColumnHeader.jsx";
import AddColumn from "./AddColumn.jsx";

export default function TaskBoard({ tasks, setTasks }) {
  const [now, setNow] = useState(() => Date.now());
  const [selectedTask, setSelectedTask] = useState(null);
  const [columns, setColumns] = useState([
    { id: "todo", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "done", title: "Done" },
  ]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const scrollStartX = useRef(0);
  const boardRef = useRef(null);

  function handleMouseDown(e) {
    if (e.button !== 0) return;

    // Ignore interactive elements and columns if you want to preserve
    // task and column dragging.
    if (
      e.target.closest(
        "button, input, textarea, select, a, [draggable='true'], .column, .column-drag-handle, .task-card, .task-card.running",
      )
    )
      return;

    setIsDragging(true);
    dragStartX.current = e.clientX;
    scrollStartX.current = boardRef.current.scrollLeft;
  }

  function handleMouseMove(e) {
    if (!isDragging || !boardRef.current) return;

    const delta = e.clientX - dragStartX.current;
    boardRef.current.scrollLeft = scrollStartX.current - delta;
  }

  function handleMouseUp() {
    setIsDragging(false);
  }

  useEffect(() => {
    function stopDragging() {
      setIsDragging(false);
    }

    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("blur", stopDragging);

    return () => {
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("blur", stopDragging);
    };
  }, [isDragging]);

  const isTaskRunning = (task) => task.sessions.some((session) => session.stop === null);
  const hasRunningTasks = tasks.some(isTaskRunning);

  function showWarning(message) {
    setToast({ message, type: "warning" });

    setTimeout(() => {
      setToast(null);
    }, 4000);
  }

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

    if (!taskId) return;

    setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, status } : task)));
  }

  function handleDragOver(e) {
    e.preventDefault();
  }

  function handleColumnDragStart(e, columnId) {
    e.dataTransfer.setData("columnId", columnId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleColumnDrop(e, targetColumnId) {
    e.preventDefault();

    const draggedColumnId = e.dataTransfer.getData("columnId");

    if (!draggedColumnId || draggedColumnId === targetColumnId) {
      return;
    }

    setColumns((prev) => {
      const updated = [...prev];

      const fromIndex = updated.findIndex((col) => col.id === draggedColumnId);

      const toIndex = updated.findIndex((col) => col.id === targetColumnId);

      if (fromIndex === -1 || toIndex === -1) return prev;

      const [draggedColumn] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, draggedColumn);

      return updated;
    });
  }

  function getSessionDuration(session) {
    const end = session.stop ?? now;
    return end - session.start;
  }

  function getTaskDuration(task) {
    return task.sessions.reduce((total, session) => total + getSessionDuration(session), 0);
  }

  function addTask(status) {
    setTasks((prev) => [...prev, MakeTask(status)]);
  }

  function updateTaskStatusIds(oldStatusId, newStatusId) {
    setTasks((prev) =>
      prev.map((task) => (task.status === oldStatusId ? { ...task, status: newStatusId } : task)),
    );
  }

  function columnExists(title) {
    const statusId = toId(title);
    return columns.some((column) => column.id === statusId);
  }

  function maybeAddColumn(title) {
    if (columnExists(title)) {
      showWarning("Column with that title already exists");
      return;
    }

    setColumns((prev) => [...prev, MakeColumn(title)]);
  }

  function maybeUpdateColumn(id, title) {
    if (toId(title) === id) return;

    if (columnExists(title)) {
      showWarning("Column with that title already exists");
      return;
    }

    const newColumn = MakeColumn(title);
    setColumns((prev) => prev.map((column) => (column.id === id ? newColumn : column)));

    updateTaskStatusIds(id, newColumn.id);
  }

  function removeColumn(id) {
    setColumns((prev) => prev.filter((column) => column.id !== id));
  }

  const activeTask = tasks.find((task) => task.id === selectedTask);
  const totalElapsedMs = tasks.reduce((total, task) => total + getTaskDuration(task), 0);

  return (
    <section id="center">
      <div className={`board ${isDragging ? "dragging" : ""}`} ref={boardRef}>
        {columns.map((column) => (
          <div
            key={column.id}
            className="column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div
              className="column-drag-handle"
              draggable
              onDragStart={(e) => handleColumnDragStart(e, column.id)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleColumnDrop(e, column.id)}
            >
              <ColumnHeader
                column={column}
                maybeUpdateColumn={maybeUpdateColumn}
                removeColumn={removeColumn}
              />
            </div>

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

            <button onClick={() => addTask(column.id)}>+ Add task</button>
          </div>
        ))}

        <AddColumn className="column" maybeAddColumn={maybeAddColumn} />
      </div>

      {activeTask && (
        <TaskPanel
          task={activeTask}
          now={now}
          setTasks={setTasks}
          setSelectedTask={setSelectedTask}
        />
      )}

      <button
        className={`timer-button ${historyOpen ? "open" : ""}`}
        onClick={() => setHistoryOpen(!historyOpen)}
      >
        <h1>{formatTime(totalElapsedMs)}</h1>
      </button>

      <div className={`history-panel ${historyOpen ? "open" : ""}`}>
        <div className="history-content">
          <DailySummary tasks={tasks} now={now} />
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </section>
  );
}

function MakeColumn(title) {
  return {
    id: toId(title),
    title: title,
  };
}
