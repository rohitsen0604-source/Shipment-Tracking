import { spawn } from "node:child_process";
import path from "node:path";

const WORKSPACES = ["backend", "customer", "admin"];
const isWin = process.platform === "win32";
const ROOT = path.resolve(import.meta.dirname, "..");
const action = process.argv[2];

function spawnNpm(cwd, args) {
  const command = isWin ? "cmd.exe" : "npm";
  const commandArgs = isWin ? ["/c", "npm.cmd", ...args] : args;
  return spawn(command, commandArgs, {
    cwd: path.join(ROOT, cwd),
    stdio: "inherit",
    shell: false,
  });
}

function runCommand(cwd, args) {
  return new Promise((resolve, reject) => {
    const child = spawnNpm(cwd, args);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cwd}: npm ${args.join(" ")} exited with ${code}`));
    });
  });
}

async function runSequential(argsForApp) {
  for (const ws of WORKSPACES) {
    const args = argsForApp(ws);
    if (!args) continue;
    console.log(`\n==> [${ws}] npm ${args.join(" ")}`);
    await runCommand(ws, args);
  }
}

async function main() {
  if (action === "setup") {
    await runSequential(() => ["install"]);
    await runCommand("backend", ["run", "prisma:generate"]);
    return;
  }

  if (action === "typecheck") {
    await runSequential(() => ["run", "typecheck"]);
    return;
  }

  if (action === "lint") {
    await runSequential((ws) => (ws === "backend" ? null : ["run", "lint"]));
    return;
  }

  if (action === "build") {
    await runSequential(() => ["run", "build"]);
    return;
  }

  if (action === "dev") {
    const children = WORKSPACES.map((ws) => spawnNpm(ws, ["run", "dev"]));

    const shutdown = () => {
      for (const child of children) {
        if (!child.killed) child.kill("SIGTERM");
      }
      process.exit(0);
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
    return;
  }

  console.error("Usage: node scripts/workspace.mjs <setup|dev|build|typecheck|lint>");
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
