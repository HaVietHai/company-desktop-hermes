import { describe, it, expect, vi, beforeEach } from "vitest";

// Spy on the DB handle release (and avoid loading the native better-sqlite3
// binding). The delete CLI is intentionally NOT mocked — see the order note
// in the first test.
const { closeDbConnection } = vi.hoisted(() => ({
  closeDbConnection: vi.fn(),
}));

vi.mock("./db", () => ({
  closeDbConnection,
  getDbConnection: vi.fn(),
}));

import { deleteProfile } from "./profiles";

describe("deleteProfile releases the DB handle before deleting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Regression: on Windows the app's cached SQLite handle on the active
  // profile's state.db blocked the CLI from removing the directory
  // ([WinError 32]). The fix closes that handle BEFORE the CLI runs.
  //
  // We delete a profile that doesn't exist, so the real CLI throws. Because
  // closeDbConnection is still recorded, it must have run *before* the CLI —
  // if it were placed after, the CLI's throw would skip it and this fails.
  it("closes the DB handle before invoking the delete CLI", () => {
    deleteProfile("nonexistent_agent_for_test");

    expect(closeDbConnection).toHaveBeenCalledTimes(1);
  });

  it("never touches the default profile", () => {
    const result = deleteProfile("default");

    expect(result.success).toBe(false);
    expect(closeDbConnection).not.toHaveBeenCalled();
  });

  it("rejects an invalid profile name before closing anything", () => {
    const result = deleteProfile("Tên Có Dấu");

    expect(result.success).toBe(false);
    expect(closeDbConnection).not.toHaveBeenCalled();
  });
});
