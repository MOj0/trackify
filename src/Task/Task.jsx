import "../App.css";
import "./Task.css";

export default function Task({ task, setSelectedTask, setTasks }) {
  function handleDragStart(e, taskId) {
    e.dataTransfer.setData("taskId", taskId);
  }

  const isTaskRunning = (task) => task.sessions.some((session) => session.stop === null);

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

  return (
    <>
      <div
        className={`task-card ${isTaskRunning(task) ? "running" : ""}`}
        draggable
        onDragStart={(e) => handleDragStart(e, task.id)}
        onClick={() => setSelectedTask(task.id)}
      >
        <span>{task.title || "New task"}</span>

        <button
          className={`task-start-button ${isTaskRunning(task) ? "stop" : "start"}`}
          onClick={(e) => {
            e.stopPropagation();
            (isTaskRunning(task) ? stopTimer : startTimer)(task.id);
          }}
        />
      </div>
    </>
  );
}

export const MakeTask = (status, title) => {
  return {
    id: crypto.randomUUID(),
    title: title,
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
    {
      id: "task-22",
      title: "Terrain generation",
      description: "",
      status: "todo",
      sessions: [
        {
          start: date(20, 10),
          stop: date(29, 11, 15),
        },
      ],
    },
    {
      id: "task-222",
      title: "Terrain generation",
      description: "",
      status: "todo",
      sessions: [
        {
          start: date(21, 10),
          stop: date(29, 11, 15),
        },
      ],
    },
    {
      id: "task-2222",
      title: "Terrain generation",
      description: "",
      status: "todo",
      sessions: [
        {
          start: date(22, 10),
          stop: date(29, 11, 15),
        },
      ],
    },
    {
      id: "task-22222",
      title: "Terrain generation",
      description: "",
      status: "todo",
      sessions: [
        {
          start: date(23, 10),
          stop: date(29, 11, 15),
        },
      ],
    },
    {
      id: "task-222222",
      title: "Terrain generation",
      description: "",
      status: "todo",
      sessions: [
        {
          start: date(24, 10),
          stop: date(29, 11, 15),
        },
      ],
    },
    {
      id: "task-2222222",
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
