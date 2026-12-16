
const RutaDB = (() => {
  const DB_NAME = "RutaEntregaDB";
  const DB_VERSION = 1;

  const STORES = [
    "recorridos",
    "registros",
    "documentos",
    "configuracion"
  ];

  function abrir() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = event => {
        const db = event.target.result;

        STORES.forEach(nombre => {
          if (!db.objectStoreNames.contains(nombre)) {
            db.createObjectStore(nombre, {
              keyPath: "id"
            });
          }
        });
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function guardar(tabla, dato) {
    const db = await abrir();

    return new Promise((resolve, reject) => {
      const tx = db.transaction(tabla, "readwrite");
      tx.objectStore(tabla).put(dato);

      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };

      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  }

  async function listar(tabla) {
    const db = await abrir();

    return new Promise((resolve, reject) => {
      const tx = db.transaction(tabla, "readonly");
      const request = tx.objectStore(tabla).getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);

      tx.oncomplete = () => db.close();
    });
  }

  async function eliminar(tabla, id) {
    const db = await abrir();

    return new Promise((resolve, reject) => {
      const tx = db.transaction(tabla, "readwrite");
      tx.objectStore(tabla).delete(id);

      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };

      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  }

  return {
    abrir,
    guardar,
    listar,
    eliminar
  };
})();

console.log("RutaEntrega: almacenamiento preparado");
