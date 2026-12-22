let cpuVechi = process.cpuUsage();
let timpVechi = performance.now();

setInterval(() => {
  const cpu = process.cpuUsage(cpuVechi);
  const acum = performance.now();
  process.send?.({
    cpu: (cpu.user + cpu.system) / 10 / (acum - timpVechi),
    memorie: process.memoryUsage().rss / 1024 / 1024,
  });
  cpuVechi = process.cpuUsage();
  timpVechi = acum;
}, 1000).unref();
