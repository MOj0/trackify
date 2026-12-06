import { useState } from "react";

import "./Toast.css";

export default function Toast({ message, type = "warning", onClose }) {
  const [closing, setClosing] = useState(false);

  function handleClose() {
    setClosing(true);

    setTimeout(() => {
      onClose();
      setClosing(false);
    }, 500);
  }

  if (!closing) {
    setTimeout(handleClose, 4000);
  }

  return (
    <div className={`toast ${type} ${closing ? "out" : ""}`}>
      <span>{message}</span>
      <button onClick={handleClose}>×</button>
    </div>
  );
}
