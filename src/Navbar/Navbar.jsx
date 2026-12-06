import { useState, useEffect, useRef } from "react";
import { Settings, Upload } from "lucide-react";
import { saveProjectToFile, importProjectFromFile } from "../Utils";
import "./Navbar.css";

export default function Navbar({
  title,
  setTitle,
  background,
  setBackground,
  tasks,
  setTasks,
  columns,
  setColumns,
  fileHandle,
  showInfo,
}) {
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

          <label>Import/export project</label>

          {/* // TODO: Maybe display this somwhow */}
          {/* <button onClick={selectSaveFile}>Select save file</button>
          <p>{fileHandle?.name ?? "No save file selected"}</p> */}

          <button
            onClick={async () => {
              const project = await importProjectFromFile(
                fileHandle,
                title,
                setTasks,
                setColumns,
                setTitle,
                showInfo,
              );
              // NOTE: We have to prompt the save file here since we have user intention.
              // Otherwise user has to manually click Ctrl+S or Save Project button in order for periodic saves to work
              await saveProjectToFile(
                fileHandle,
                project["tasks"],
                project["columns"],
                project["title"],
                showInfo,
              );
            }}
          >
            Sync project
          </button>

          <button onClick={() => saveProjectToFile(fileHandle, tasks, columns, title)}>
            Save project
          </button>
        </div>
      )}
    </header>
  );
}
