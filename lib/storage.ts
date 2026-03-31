import { UploadedHeartRateFile } from '../types';

const DB_NAME = 'FitbitDashboardDB';
const STORE_NAME = 'heartrate_files';
const DB_VERSION = 1;

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      return reject(new Error('IndexedDB not available on server'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => resolve((event.target as IDBOpenDBRequest).result);
    request.onerror = (event) => {
      console.error('Database error: ', (event.target as IDBOpenDBRequest).error);
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
}

export async function migrateLocalStorage(): Promise<void> {
  if (typeof window === 'undefined') return;
  const oldKey = 'fitbit_heartrate_files';
  const stored = localStorage.getItem(oldKey);
  
  if (stored) {
    try {
      const parsed: UploadedHeartRateFile[] = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        for (const file of parsed) {
          await saveFileToStorage(file);
        }
      }
      localStorage.removeItem(oldKey);
      console.log('Migratie van localStorage naar IndexedDB was succesvol.');
    } catch (e) {
      console.error('Kon oude localStorage bestanden niet migreren.', e);
    }
  }
}

export async function getFilesFromStorage(): Promise<UploadedHeartRateFile[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('getFilesFromStorage error:', e);
    return [];
  }
}

export async function saveFileToStorage(file: UploadedHeartRateFile): Promise<void> {
  const db = await openDB();
  const existingFiles = await getFilesFromStorage();
  const duplicate = existingFiles.find(
    (f) => f.originalFileName === file.originalFileName && f.fileDate === file.fileDate
  );

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    if (duplicate && duplicate.id !== file.id) {
        store.delete(duplicate.id);
    }
    
    const request = store.put(file);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteFileFromStorage(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getFileById(id: string): Promise<UploadedHeartRateFile | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('getFileById error:', e);
    return null;
  }
}