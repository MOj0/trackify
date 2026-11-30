#!node

const { spawn } = require("child_process");
const path = require("path");

// Resolve the root of the Trackify project.
const projectRoot = path.resolve(__dirname, "..");
const command = process.argv[2];

if (command === "init") {
    console.log("Starting trackify...\n");

    const npm = process.platform === "win32" ? "npm.cmd" : "npm";

    const child = spawn(npm, ["run", "dev"], {
        cwd: projectRoot,
        stdio: "inherit",
        shell: process.platform === "win32",
    });

    child.on("error", (error) => {
        console.error("Failed to start trackify:", error.message);
    });

    child.on("exit", (code) => {
        process.exitCode = code ?? 1;
    });
} else {
    console.log("Usage: trackify init");
}
