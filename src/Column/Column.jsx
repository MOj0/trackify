import ColumnHeader from "./ColumnHeader";
import Task from "../Task/Task";
import AddTask from "../Task/AddTask";

export default function Column({
  column,
  tasks,
  setTasks,
  setSelectedTask,
  maybeUpdateColumn,
  removeColumn,
  addTask,
  handleDragOver,
  handleDrop,
  handleColumnDragStart,
  handleColumnDrop,
  showWarning,
}) {
  const columnTasks = tasks.filter((task) => task.status === column.id);

  return (
    <div className="column" onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, column.id)}>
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

      {columnTasks.map((task) => (
        <Task
          key={task.id}
          tasks={tasks}
          currentTask={task}
          setSelectedTask={setSelectedTask}
          setTasks={setTasks}
          showWarning={showWarning}
        />
      ))}

      <AddTask columnId={column.id} addTask={addTask} />
    </div>
  );
}
