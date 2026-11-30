export default function BackgroundSettings({ background, setBackground }) {
  function handleImageUpload(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    // Read the image as a Base64 data URL.
    const reader = new FileReader();

    reader.onload = () => {
      const imageUrl = reader.result;

      setBackground(imageUrl);
      localStorage.setItem("app-background", imageUrl);
    };

    reader.readAsDataURL(file);
  }

  function removeBackground() {
    setBackground("");
    localStorage.removeItem("app-background");
  }

  return (
    <div>
      <label>
        Choose background
        <input type="file" accept="image/*" onChange={handleImageUpload} />
      </label>

      {background && <button onClick={removeBackground}>Remove background</button>}
    </div>
  );
}
