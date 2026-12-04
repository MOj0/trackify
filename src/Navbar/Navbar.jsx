import { useState, useEffect, useRef } from "react";
import { Settings, Upload } from "lucide-react";
import "./Navbar.css";

export default function Navbar({ background, setBackground, tasks }) {
  const [title, setTitle] = useState("Cool project");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    document.title = title || "Trackify";
  }, [title]);

  useEffect(() => {
    let favicon = document.querySelector("link[rel~='icon']");

    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.appendChild(favicon);
    }

    favicon.href = background || "/favicon.png";
  }, [background]);

  function handleImageUpload(event) {
    const file = event.target.files[0];

    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageUrl = reader.result;

      setBackground(imageUrl);
      localStorage.setItem("app-background", imageUrl);
    };

    reader.readAsDataURL(file);
  }

  function removeBackground() {
    setBackground(null);
    localStorage.removeItem("app-background");
  }

  function exportTasks(tasks) {
    const json = JSON.stringify(tasks, null, 2);

    const blob = new Blob([json], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "tasks.json";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function importTasks(file, setTasks) {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const importedTasks = JSON.parse(event.target.result);

        if (!validateTasks(importedTasks)) {
          throw new Error("Invalid task data.");
        }

        setTasks(importedTasks);
      } catch (error) {
        alert("Could not import tasks: " + error.message);
      }
    };

    reader.onerror = () => {
      alert("Could not read the selected file.");
    };

    reader.readAsText(file);
  }

  function validateTasks(tasks) {
    if (!Array.isArray(tasks)) {
      return false;
    }

    return tasks.every((task) => {
      return (
        typeof task.id === "string" &&
        typeof task.title === "string" &&
        typeof task.description === "string" &&
        ["todo", "in-progress", "done"].includes(task.status) &&
        Array.isArray(task.sessions) &&
        task.sessions.every(
          (session) =>
            typeof session.start === "number" &&
            (session.stop === null || typeof session.stop === "number"),
        )
      );
    });
  }

  return (
    <header className="navbar">
      <input
        className="navbar-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <button className="settings-button" onClick={() => setSettingsOpen(!settingsOpen)}>
        <Settings size={20} className={settingsOpen ? "settings-icon active" : "settings-icon"} />
      </button>

      {settingsOpen && (
        <div className="settings-panel" ref={settingsRef}>
          <h3>Settings</h3>

          <label>Background</label>
          <label className="file-upload-button">
            <Upload size={16} />
            Choose a background
            <input type="file" accept="image/*" onChange={handleImageUpload} />
          </label>

          {background && <button onClick={removeBackground}>Remove background</button>}

          <hr />

          <label>Import/export tasks</label>

          <label className="file-upload-button">
            <Upload size={16} />
            Import tasks
            <input
              type="file"
              accept=".json,application/json"
              onChange={(event) => {
                const file = event.target.files[0];

                if (file) {
                  importTasks(file, setTasks);
                }

                event.target.value = "";
              }}
            />
          </label>

          <button onClick={() => exportTasks(tasks)}>Export tasks</button>
        </div>
      )}
    </header>
  );
}
