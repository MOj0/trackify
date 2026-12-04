import { useState } from "react";
import { Plus, Check, X } from "lucide-react";

import "./AddColumn.css";

export default function AddColumn({ maybeAddColumn }) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  function clear() {
    setTitle("");
    setIsAdding(false);
  }

  function handleSubmit() {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return false;

    if (!maybeAddColumn(trimmedTitle)) {
      return false;
    }

    setTitle("");
    setIsAdding(false);

    return true;
  }

  if (!isAdding) {
    return (
      <button className="add-column-button" onClick={() => setIsAdding(true)}>
        <Plus size={24} />
      </button>
    );
  }

  return (
    <div className="add-column-form">
      <input
        autoFocus
        type="text"
        placeholder="Column title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
          if (e.key === "Escape") clear();
        }}
        onBlur={(e) => {
          if (!(e.relatedTarget instanceof HTMLButtonElement) && !handleSubmit()) {
            requestAnimationFrame(() => {
              e.target.focus();
            });
          }
        }}
      />

      <button onClick={handleSubmit}>
        <Check size={20} />
      </button>

      <button onClick={clear}>
        <X size={20} />
      </button>
    </div>
  );
}
