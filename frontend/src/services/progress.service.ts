import { apiUrl, client } from '../conf/axios';
import type { LevelProgress, LevelRunSummary, ProgressMap } from '../lib/progress';

const STORAGE_KEY = 'fulgora:progress:v1';
const CLIENT_KEY = 'fulgora:client-id';

//localStorage is the main store: progress lives in this browser.
function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    //localStorage unavailable (private mode, sandboxed iframe): progress stays in memory.
  }
}

//Anonymous browser id; there are no accounts, the backend keys progress by this id.
export function getClientId(): string {
  let id = safeGet(CLIENT_KEY);
  if (!id) {
    id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    safeSet(CLIENT_KEY, id);
  }
  return id;
}

export function loadLocalProgress(): ProgressMap {
  const raw = safeGet(STORAGE_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as ProgressMap) : {};
  } catch {
    return {};
  }
}

export function saveLocalProgress(progress: ProgressMap) {
  safeSet(STORAGE_KEY, JSON.stringify(progress));
}

export function clearLocalProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    //localStorage unavailable: nothing to clear.
  }
}

//Optional sync with the Express + Sequelize backend; skipped when VITE_API_URL is unset.
export const backendEnabled = Boolean(apiUrl);

type RemoteProgressResponse = { data: LevelProgress[] };

export async function fetchRemoteProgress(clientId: string): Promise<ProgressMap | null> {
  if (!backendEnabled) return null;
  try {
    const response = await client.get<RemoteProgressResponse>(`/progress/${clientId}`);
    if (response.status !== 200) return null;
    return Object.fromEntries(response.data.data.map((p) => [p.levelId, p]));
  } catch (error) {
    console.warn('[fulgora] Sin conexión con el servidor; se usa el avance local.', error);
    return null;
  }
}

export async function pushLevelProgress(clientId: string, level: LevelProgress): Promise<boolean> {
  if (!backendEnabled) return false;
  try {
    const response = await client.put(`/progress/${clientId}/levels/${level.levelId}`, level);
    return response.status === 200;
  } catch {
    return false;
  }
}

export async function pushLevelResult(clientId: string, levelId: string, summary: LevelRunSummary): Promise<boolean> {
  if (!backendEnabled) return false;
  try {
    const response = await client.post(`/progress/${clientId}/results`, { levelId, ...summary });
    return response.status === 201;
  } catch {
    return false;
  }
}

export async function deleteRemoteProgress(clientId: string): Promise<boolean> {
  if (!backendEnabled) return false;
  try {
    const response = await client.delete(`/progress/${clientId}`);
    return response.status === 200;
  } catch {
    return false;
  }
}
