// lib/syncEngine.js

import { getCropRecords, updateRecordStatus } from "./storage";

// Simulate sync process
export const runSync = async (options = {}) => {
  const {
    delay = 1000,
    failRandomly = false,
    partial = false,
    offline = false,
  } = options;

  let records = getCropRecords();

  if (offline) {
    return { success: false, message: "Offline mode enabled" };
  }

  for (let i = 0; i < records.length; i++) {
    const record = records[i];

    if (record.status === "synced") continue;

    // simulate syncing
    updateRecordStatus(record.id, "syncing");

    await new Promise((res) => setTimeout(res, delay));

    // simulate failure
    if (failRandomly && Math.random() < 0.3) {
      updateRecordStatus(record.id, "failed");
      continue;
    }

    // simulate partial sync (stop midway)
    if (partial && i > records.length / 2) {
      break;
    }

    // success
    updateRecordStatus(record.id, "synced");
  }

  return { success: true };
};

// Reset failed → pending
export const resetFailedToPending = () => {
  let records = getCropRecords();

  records.forEach((r) => {
    if (r.status === "failed") {
      updateRecordStatus(r.id, "pending");
    }
  });
};