// IndexedDB adapter matching Beat Studio v7 'beatstudio' v1 object stores for 100% backwards compatibility.
const DB_PROMISE = typeof indexedDB === 'undefined'
  ? Promise.reject(new Error('IndexedDB unavailable'))
  : new Promise((res, rej) => {
      try {
        const r = indexedDB.open('beatstudio', 1);
        r.onupgradeneeded = () => {
          const d = r.result;
          ['projects', 'templates', 'media'].forEach((s) => {
            if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' });
          });
        };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) {
        rej(e);
      }
    });

const tx = (s, m, fn) =>
  DB_PROMISE.then(
    (d) =>
      new Promise((res, rej) => {
        const t = d.transaction(s, m);
        const q = fn(t.objectStore(s));
        t.oncomplete = () => res(q && q.result);
        t.onerror = () => rej(t.error);
      }),
  );

export const idbPut = (s, v) => tx(s, 'readwrite', (o) => o.put(v));
export const idbGet = (s, k) => tx(s, 'readonly', (o) => o.get(k));
export const idbAll = (s) => tx(s, 'readonly', (o) => o.getAll());
export const idbDel = (s, k) => tx(s, 'readwrite', (o) => o.delete(k));
