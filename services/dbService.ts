
import { ElectricalData } from '../types';

const DB_NAME = 'VoltMasterDB';
const STORE_NAME = 'readings';
const DB_VERSION = 1;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'timestamp' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveReading = async (db: IDBDatabase, reading: ElectricalData) => {
  // Fix: use 'readwrite' (all lowercase) for IDBTransactionMode
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  await store.put(reading);
  
  // Cleanup: Keep only last 10,000 readings (~2.7 hours at 1Hz)
  // Real-world might want more, but browser storage is finite.
  const countRequest = store.count();
  countRequest.onsuccess = () => {
    if (countRequest.result > 10000) {
      const cursorRequest = store.openCursor();
      cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result;
        if (cursor) {
          store.delete(cursor.key);
        }
      };
    }
  };
};

export const getHistory = (db: IDBDatabase, limit = 100): Promise<ElectricalData[]> => {
  return new Promise((resolve, reject) => {
    // Fix: use 'readonly' (all lowercase) for IDBTransactionMode
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll(null, limit);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const clearDatabase = (db: IDBDatabase): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Fix: use 'readwrite' (all lowercase) for IDBTransactionMode
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};
