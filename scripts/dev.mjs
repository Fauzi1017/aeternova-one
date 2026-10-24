import { spawn } from "node:child_process";
const children = ["@aeternova/website", "@aeternova/simulator"].map((name) =>
  process.platform === "win32"
    ? spawn(`npm run dev --workspace ${name}`, {
        stdio: "inherit",
        shell: true,
      })
    : spawn("npm", ["run", "dev", "--workspace", name], {
        stdio: "inherit",
      }),
);
let stopping = false;
function stop(code, signal = "SIGTERM") {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) {
    if (child.pid === undefined || child.exitCode !== null) continue;
    if (process.platform === "win32") {
      const killer = spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
        stdio: "ignore",
        windowsHide: true,
      });
      killer.on("error", (error) => {
        console.error(`Unable to stop child process ${child.pid}: ${error.message}`);
      });
      killer.on("exit", (killCode) => {
        if (killCode !== 0 && child.exitCode === null)
          console.error(`Unable to stop child process ${child.pid} (taskkill exited ${killCode}).`);
      });
    } else {
      child.kill(signal);
    }
  }
}
for (const child of children) {
  child.on("error", (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopping) stop(code ?? 1);
  });
}
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => stop(0, signal));
