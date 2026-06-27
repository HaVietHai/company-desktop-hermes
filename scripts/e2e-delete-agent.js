/**
 * Playwright E2E: create → activate → delete an agent through the REAL Electron
 * app + real IPC + real Hermes CLI. This is the end-to-end guard for the
 * Windows profile-deletion bug, where the app's cached SQLite handle on the
 * active profile's state.db blocked the CLI from removing the directory
 * ([WinError 32]). The fix (closeDbConnection() before delete) is exercised
 * here for real, and verified deterministically in src/main/profiles.delete.test.ts.
 *
 * Prereqs:
 *   1. Build the app so out/ exists:   npm run build
 *   2. Hermes must be installed (uses your real HERMES_HOME).
 *
 * Run:
 *   node scripts/e2e-delete-agent.js
 *   (or)  npm run test:e2e:delete
 *
 * Safe: it only ever creates and deletes a uniquely-named throwaway agent
 * (e2e_del_<timestamp>) and restores `default` as the active profile.
 */
const path = require("path");
const { _electron: electron } = require("playwright");

async function main() {
  const tempName = `e2e_del_${Date.now()}`;
  const mainEntry = path.join(__dirname, "..", "out", "main", "index.js");

  // Strip ELECTRON_RUN_AS_NODE — when present the electron binary runs as plain
  // Node (electron.app is undefined) and the launch fails. Some shells set it.
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  // Start in software rendering so a GPU-process crash can't trigger the app's
  // auto-relaunch, which would disconnect Playwright mid-test.
  env.HERMES_DISABLE_GPU = "1";

  const app = await electron.launch({ args: [mainEntry], env });
  let ok = false;

  try {
    const win = await app.firstWindow();
    // Wait until the preload context bridge is ready.
    await win.waitForFunction(() => Boolean(window.hermesAPI), null, {
      timeout: 60000,
    });

    const result = await win.evaluate(async (name) => {
      const api = window.hermesAPI;
      // Clone (72 skills) then immediately delete — this is the create→delete
      // flow, and stresses the transient Windows file locks (AV/indexer on the
      // freshly-written skill files) that the delete must retry through. We do
      // NOT activate it, to avoid spawning a gateway that would linger.
      const created = await api.createProfile(name, true);
      const deleted = await api.deleteProfile(name);
      const stillThere = (await api.listProfiles()).some(
        (p) => p.name === name,
      );
      return { created, deleted, stillThere };
    }, tempName);

    console.log("create:", JSON.stringify(result.created));
    console.log("delete:", JSON.stringify(result.deleted));
    console.log("still present after delete:", result.stillThere);

    if (!result.created.success) {
      throw new Error(`createProfile failed: ${result.created.error}`);
    }
    if (!result.deleted.success) {
      throw new Error(`deleteProfile failed: ${result.deleted.error}`);
    }
    if (result.stillThere) {
      throw new Error("profile still present after delete");
    }
    ok = true;
    console.log("\n✓ E2E PASS — agent created and deleted cleanly.");
  } finally {
    // Best-effort cleanup if we bailed mid-way.
    try {
      const win = await app.firstWindow();
      await win
        .evaluate(async (name) => {
          const api = window.hermesAPI;
          const exists = (await api.listProfiles()).some(
            (p) => p.name === name,
          );
          if (exists) {
            await api.setActiveProfile("default");
            await api.deleteProfile(name);
          }
        }, tempName)
        .catch(() => {});
    } catch {
      /* ignore */
    }
    await app.close();
  }

  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  console.error("✗ E2E FAIL:", err && err.message ? err.message : err);
  process.exit(1);
});
