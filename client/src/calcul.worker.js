import { intervalMedie } from './bootstrap.js';

self.onmessage = (event) => {
  self.postMessage(intervalMedie(event.data));
};
