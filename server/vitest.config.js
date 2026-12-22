import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      DB_FILE: ':memory:', // baza de date temporara, doar in memorie
      JWT_SECRET: 'secret-folosit-doar-la-teste',
      EXCHANGE_URL: 'http://localhost:4999/rates/EUR',
    },
    coverage: {
      include: ['src/**'],
      // Scripturi pornite de mana, nu fac parte din API
      exclude: ['src/index.js', 'src/seed.js', 'src/benchmark.js', 'src/simulatorValutar.js'],
      thresholds: { statements: 70, branches: 60 },
    },
  },
});