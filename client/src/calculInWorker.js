export function calculInWorker(valori) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./calcul.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (event) => {
      resolve(event.data);
      worker.terminate();
    };
    worker.onerror = () => {
      reject(new Error('Calculul din worker a esuat'));
      worker.terminate();
    };
    worker.postMessage(valori);
  });
}
