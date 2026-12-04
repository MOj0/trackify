import { useState, useRef, useEffect } from "react";
import { Ellipsis } from "lucide-react";
import "../App.css";

export default function ColumnHeader({ column, maybeUpdateColumn, removeColumn }) {
  const [editTitle, setEditTitle] = useState(column.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="column-header">
      <input
        className="column-status"
        type="text"
        value={editTitle}
        onChange={(e) => setEditTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
        }}
        onBlur={(e) => {
          if (!maybeUpdateColumn(column.id, editTitle.trim())) {
            requestAnimationFrame(() => {
              e.target.focus();
            });
          }
        }}
      />

      <div className="column-menu-container" ref={menuRef}>
        <button
          className="column-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          title="Column options"
        >
          <Ellipsis size={20} />
        </button>

        {menuOpen && (
          <div className="column-menu">
            <button
              className="column-menu-item remove"
              onClick={() => {
                removeColumn(column.id);
                setMenuOpen(false);
              }}
            >
              Remove
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
