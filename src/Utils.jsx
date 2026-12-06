export const formatTime = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
};

export const toId = (text) => text.toLowerCase().replace(/\s+/g, "-");

export async function saveProjectToFile(fileHandle, tasks, columns, projectTitle, showInfo) {
  if (!fileHandle.current) {
    await selectSaveFile(false, fileHandle, projectTitle);

    if (!fileHandle.current) return;
  }

  try {
    const projectObject = {
      title: projectTitle,
      tasks,
      columns,
    };

    const writable = await fileHandle.current.createWritable();
    await writable.write(JSON.stringify(projectObject, null, 2));
    await writable.close();

    // showInfo("Project saved to file: ", fileHandle.current);
  } catch (error) {
    // showInfo("Could not save project:", error);
    console.error("Could not save project:", error);
  }
}

export async function importProjectFromFile(
  fileHandle,
  projectTitle,
  setTasks,
  setColumns,
  setTitle,
  showInfo,
) {
  await selectSaveFile(true, fileHandle, projectTitle);

  if (!fileHandle.current) return;

  const fileData = await fileHandle.current.getFile();
  const fileContent = await fileData.text();

  const importedProjectData = JSON.parse(fileContent);

  setTasks(importedProjectData["tasks"]);
  setColumns(importedProjectData["columns"]);
  setTitle(importedProjectData["title"]);

  // showInfo("Project imported from file: ", fileHandle.current);

  return importedProjectData;
}

async function selectSaveFile(isImport, fileHandle, projectTitle) {
  try {
    fileHandle.current = await openSaveFile(isImport, projectTitle);
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("Could not select file:", error);
    }
  }
}

async function openSaveFile(isImport, projectTitle) {
  if (isImport) {
    const [fileHandle] = await window.showOpenFilePicker({
      types: [
        {
          description: "JSON files",
          accept: {
            "application/json": [".json"],
          },
        },
      ],
    });

    return fileHandle;
  } else {
    return await window.showSaveFilePicker({
      suggestedName: projectTitle + ".json",
      types: [
        {
          description: "JSON files",
          accept: {
            "application/json": [".json"],
          },
        },
      ],
    });
  }
}
