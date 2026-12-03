import "./App.css";
import "./Task.css";

export default function Task({ task, setSelectedTask }) {
  function handleDragStart(e, taskId) {
    e.dataTransfer.setData("taskId", taskId);
  }

  const isTaskRunning = (task) => task.sessions.some((session) => session.stop === null);

  return (
    <button
      className={`task-card ${isTaskRunning(task) ? "running" : ""}`}
      draggable
      onDragStart={(e) => handleDragStart(e, task.id)}
      onClick={() => setSelectedTask(task.id)}
    >
      {task.title || "New task"}
    </button>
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
