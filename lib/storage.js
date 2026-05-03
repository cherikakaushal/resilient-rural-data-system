// lib/storage.js

export const saveCropRecord = async (record) => {
  let existing = JSON.parse(localStorage.getItem("records") || "[]");
  existing.push({
    ...record,
    id: Date.now(),
    status: "pending",
  });
  localStorage.setItem("records", JSON.stringify(existing));
};

export const getCropRecords = () => {
  return JSON.parse(localStorage.getItem("records") || "[]");
};

export const updateRecordStatus = (id, status) => {
  let records = getCropRecords();
  const updated = records.map((r) =>
    r.id === id ? { ...r, status } : r
  );
  localStorage.setItem("records", JSON.stringify(updated));
};