import { UploadedHeartRateFile } from '../types';

const STORAGE_KEY = 'fitbit_heartrate_files';

export function getFilesFromStorage(): UploadedHeartRateFile[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error('Kon lokale opslag niet uitlezen.', e);
    return [];
  }
}

export function saveFileToStorage(file: UploadedHeartRateFile): void {
  if (typeof window === 'undefined') return;
  const files = getFilesFromStorage();
  // Filter existing by filename/date to prevent duplicates
  const existingIndex = files.findIndex(f => f.originalFileName === file.originalFileName && f.fileDate === file.fileDate);
  if (existingIndex > -1) {
    files[existingIndex] = file;
  } else {
    files.push(file);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
}

export function deleteFileFromStorage(id: string): void {
  if (typeof window === 'undefined') return;
  const files = getFilesFromStorage();
  const newFiles = files.filter(f => f.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newFiles));
}

export function getFileById(id: string): UploadedHeartRateFile | null {
  const files = getFilesFromStorage();
  return files.find(f => f.id === id) || null;
}