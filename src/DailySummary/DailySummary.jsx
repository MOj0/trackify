import { formatTime } from "../Utils.jsx";
import "../App.css";
import "./DailySummary.css";

export default function DailySummary({ tasks, now }) {
  const dailySummary = getDailySummary(tasks, now);

  return (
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
