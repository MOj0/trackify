import { useState, useEffect, useRef, useCallback } from "react";
import { db } from "../db";
import DailySummary from "../DailySummary/DailySummary";
import { formatTime, toId, saveProjectToFile } from "../Utils";
import { MakeTask } from "./Task";
import TaskPanel from "./TaskPanel";
import AddColumn from "../Column/AddColumn";
import Column from "../Column/Column";

import "../App.css";

const syncWaitTime = 1000 * 15;

export default function TaskBoard({
  projectTitle,
  setProjectTitle,
  tasks,
  setTasks,
  columns,
  setColumns,
  fileHandle,
  showInfo,
  showWarning,
}) {
  const [now, setNow] = useState(() => Date.now());
  const [selectedTask, setSelectedTask] = useState(null);
  const [totalElapsedMs, setTotalElapsedMs] = useState(
    tasks.reduce((total, task) => total + getTaskDuration(task, now), 0),
  );
  const [historyOpen, setHistoryOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const scrollStartX = useRef(0);
  const boardRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [isProjectModified, setIsProjectModified] = useState(false);

  // Make `isProjectModified` dirty every time `tasks`, `columns` or `projectTitle` variable is modified.
  useEffect(() => {
    setIsProjectModified(true);
  }, [tasks, columns, projectTitle]);

  // Save the project to file when Ctrl+S is pressed
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        saveProjectToFile(fileHandle, tasks, columns, projectTitle, showInfo);
        setIsProjectModified(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [tasks, columns, fileHandle, projectTitle, setIsProjectModified]);

  // Save the project to file after a 15 seconds delay, after the project was modified
  useEffect(() => {
    if (!fileHandle.current || !isProjectModified) return;

    const interval = setInterval(() => {
      saveProjectToFile(fileHandle, tasks, columns, projectTitle, showInfo);
      setIsProjectModified(false);
    }, syncWaitTime);

    return () => clearInterval(interval);
  }, [tasks, columns, projectTitle, fileHandle, isProjectModified]);

  // NOTE: We could use navigator.storage.persist() but Chrome is acting really cringe and it automatically sets this value based on metrics without prompting the user

  // Load data from local DB
  useEffect(() => {
    (async () => {
      const data = await db.appState.get("current");

      if (data) {
        setTasks(data.tasks);
        setColumns(data.columns);
        setProjectTitle(data.title);

        showInfo("Data loaded from local DB");
      } else {
        showInfo("No data was loaded from local DB. Consider syncing the project from a file.");
      }

      setLoaded(true);
    })();
  }, [setTasks, setColumns, setProjectTitle]);

  // Write data to local DB
  useEffect(() => {
    if (!loaded || !isProjectModified) return;

    const interval = setInterval(() => {
      (async () => {
        db.appState.put({
          key: "current",
          title: projectTitle,
          tasks,
          columns,
        });

        showInfo("Project saved to local DB");
      })();

      setIsProjectModified(false);
    }, syncWaitTime);

    return () => clearInterval(interval);
  }, [projectTitle, tasks, columns, loaded, isProjectModified]);

  const handleMouseDown = useCallback(
    (e) => {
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
    },
    [setIsDragging, dragStartX, scrollStartX, boardRef],
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDragging || !boardRef.current) return;

      const delta = e.clientX - dragStartX.current;
      boardRef.current.scrollLeft = scrollStartX.current - delta;
    },
    [isDragging],
  );

  useEffect(() => {
    function stopDragging() {
      setIsDragging(false);
    }

    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopDragging);
    window.addEventListener("blur", stopDragging);

    return () => {
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopDragging);
      window.removeEventListener("blur", stopDragging);
    };
  }, [isDragging, handleMouseMove, handleMouseDown, setIsDragging]);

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

  function getTaskDuration(task, now) {
    return task.sessions.reduce((total, session) => total + getSessionDuration(session, now), 0);
  }

  function addTask(status, title) {
    setTasks((prev) => [...prev, MakeTask(status, title)]);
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
      return false;
    }

    setColumns((prev) => [...prev, MakeColumn(title)]);
    return true;
  }

  function maybeUpdateColumn(id, title) {
    if (toId(title) === id) return true;

    if (columnExists(title)) {
      showWarning("Column with that title already exists");
      return false;
    }

    const newColumn = MakeColumn(title);
    setColumns((prev) => prev.map((column) => (column.id === id ? newColumn : column)));

    updateTaskStatusIds(id, newColumn.id);
    return true;
  }

  function removeColumn(id) {
    setColumns((prev) => prev.filter((column) => column.id !== id));
  }

  useEffect(() => {
    if (!hasRunningTasks) return;

    const getSessionDuration = (session, now) => {
      const end = session.stop ?? now;
      return end - session.start;
    };

    const getTaskDuration = (task, now) => {
      return task.sessions.reduce((total, session) => total + getSessionDuration(session, now), 0);
    };

    const computeElapsedMsInterval = setInterval(() => {
      const now = Date.now();
      const elapsedMs = tasks.reduce((total, task) => total + getTaskDuration(task, now), 0);

      setTotalElapsedMs(elapsedMs);
    }, 100);

    return () => clearInterval(computeElapsedMsInterval);
  }, [tasks, hasRunningTasks]);

  const activeTask = tasks.find((task) => task.id === selectedTask);

  return (
    <section id="center">
      <div className={`board ${isDragging ? "dragging" : ""}`} ref={boardRef}>
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            tasks={tasks}
            setTasks={setTasks}
            setSelectedTask={setSelectedTask}
            maybeUpdateColumn={maybeUpdateColumn}
            removeColumn={removeColumn}
            addTask={addTask}
            handleDragOver={handleDragOver}
            handleDrop={handleDrop}
            handleColumnDragStart={handleColumnDragStart}
            handleColumnDrop={handleColumnDrop}
            showWarning={showWarning}
          />
        ))}

        <AddColumn className="column" maybeAddColumn={maybeAddColumn} />
      </div>

      {activeTask && (
        <TaskPanel
          tasks={tasks}
          task={activeTask}
          setTasks={setTasks}
          setSelectedTask={setSelectedTask}
          showWarning={showWarning}
        />
      )}

      <button
        className={`timer-button ${historyOpen ? "open" : ""}`}
        onClick={() => setHistoryOpen(!historyOpen)}
      >
        <h1>{formatTime(totalElapsedMs)}</h1>
      </button>

      <div className={`side-panel ${historyOpen ? "open" : ""}`}>
        <DailySummary tasks={tasks} now={now} />
      </div>
    </section>
  );
}

function MakeColumn(title) {
  return {
    id: toId(title),
    title: title,
  };
}
