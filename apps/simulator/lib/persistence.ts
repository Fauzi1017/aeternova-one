import { openDB } from "idb";
import { normalizeDocument } from "./example";
import type { ProjectDocument } from "@aeternova/schema";
const key = "aeternova:guest-project";
async function database() {
  return openDB("aeternova-simulator", 1, {
    upgrade(db) {
      db.createObjectStore("projects");
    },
  });
}
export async function loadGuest(): Promise<ProjectDocument | null> {
  let raw: unknown;
  try {
    const db = await database();
    raw = await db.get("projects", key);
    db.close();
  } catch {
    const fallback = localStorage.getItem(key);
    raw = fallback ? JSON.parse(fallback) : null;
  }
  if (!raw) {
    const fallback = localStorage.getItem(key);
    raw = fallback ? JSON.parse(fallback) : null;
  }
  return raw ? normalizeDocument(raw) : null;
}
export async function saveGuest(project: ProjectDocument) {
  const valid = normalizeDocument(project);
  try {
    const db = await database();
    await db.put("projects", valid, key);
    db.close();
    localStorage.removeItem(key);
  } catch {
    localStorage.setItem(key, JSON.stringify(valid));
  }
}
export async function clearGuest() {
  try {
    const db = await database();
    await db.delete("projects", key);
    db.close();
  } finally {
    localStorage.removeItem(key);
  }
}
export const migrationKey = "aeternova:pending-cloud-action";
