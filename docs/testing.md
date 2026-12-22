# Plan de teste

| Tip | Unealta | Ce verificam |
|---|---|---|
| Unitate | Vitest | starile analizei, validarea filtrelor |
| Integrare | Vitest + Supertest | rutele API impreuna cu baza de date |
| Negative | Vitest + Supertest | date invalide (400), neautentificat (401), fara drepturi (403) |
| Invariante | Vitest | paginare completa, nume unic, acelasi rezultat in worker |
| End-to-end | Playwright | login, filtrare, salvarea unei analize |
| Incarcare | k6 | 5, 20 si 50 de utilizatori |

Tinta de coverage pe server: minimum 70% instructiuni si 60% ramuri.


## Rezultate pe server

Din folderul `server`: `npm test` ruleaza testele, `npm run coverage` masoara si acoperirea.

- 41 de teste, toate trecute.
- Coverage: 97,89% instructiuni si 91,39% ramuri.

Nu masuram scripturile pornite de mana: `index.js`, `seed.js`, `benchmark.js`
si `simulatorValutar.js`.

## Rezultate pe client

Din folderul `client`: `npm test` ruleaza cele 3 teste ale calculului din `bootstrap.js`, toate trecute.
Ele verifica si ca aceleasi date dau exact acelasi rezultat. Comparatia dintre firul principal
si Web Worker am facut-o in browser; rezultatele sunt in `docs/packages/wrk.md`.
