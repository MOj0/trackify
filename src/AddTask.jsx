import { useState } from "react";
import "./AddTask.css";
import { Plus } from "lucide-react";

export default function AddTask({ columnId, addTask }) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    addTask(columnId, trimmedTitle);

    setTitle("");
    setIsAdding(false);
  }

  function handleCancel() {
    setTitle("");
    setIsAdding(false);
  }

  if (!isAdding) {
    return (
      <button className="add-task-button" onClick={() => setIsAdding(true)}>
        <Plus size={16} />
      </button>
    );
  }

  return (
    <form className="add-task-form" onSubmit={handleSubmit}>
      <input
        autoFocus
        type="text"
        placeholder="Enter task title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") handleCancel();
        }}
      />

      <div className="add-task-actions">
        <button type="submit">Add</button>
        <button type="button" onClick={handleCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
