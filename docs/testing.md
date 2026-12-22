# Plan de teste

| Tip | Unealta | Ce verificam |
|---|---|---|
| Unitate | Vitest | starile analizei, validarea filtrelor |
| Integrare | Vitest + Supertest | rutele API impreuna cu baza de date |
| Negative | Vitest + Supertest | date invalide (400), neautentificat (401), fara drepturi (403) |
| Invariante | Vitest | paginare completa, nume unic, acelasi rezultat in worker |
| End-to-end | Playwright | login, filtrare, salvarea, trimiterea si aprobarea unei analize, Web Worker |
| Incarcare | Autocannon | 5, 20 si 50 de utilizatori |

Tinta de coverage pe server: minimum 70% instructiuni si 60% ramuri.


## Rezultate pe server

Din folderul `server`: `npm test` ruleaza testele, `npm run coverage` masoara si acoperirea.

- 41 de teste, toate trecute.
- Coverage: 97,89% instructiuni si 91,39% ramuri.

Nu masuram scripturile pornite de mana: `index.js`, `seed.js`, `benchmark.js`
si `simulatorValutar.js`.

## Rezultate pe client

Din folderul `client`: `npm test` ruleaza cele 3 teste ale calculului din `bootstrap.js`, toate trecute.
Ele verifica si ca aceleasi date dau exact acelasi rezultat. Duratele masurate in browser
sunt in `docs/packages/wrk.md`.

## Rezultate End-to-end

Din folderul `client`: `npm run e2e` construieste interfata si o testeaza in Microsoft Edge.
Testele pornesc singure un server separat (portul 3101), cu baza de date `e2e.sqlite`,
creata din nou la fiecare rulare. Baza de date obisnuita nu este modificata.

4 teste, toate trecute:

- parola gresita este refuzata;
- fluxul complet: analistul filtreaza, salveaza si trimite, administratorul aproba;
- analistul vede doar setul publicat;
- Web Worker da acelasi rezultat ca firul principal si nu blocheaza pagina.

Pe Mac sau Linux trebuie instalat Microsoft Edge sau schimbat `channel` in `playwright.config.js`.

## Incarcare

Din folderul `server`: `npm run load`. Rezultatele sunt in `docs/capacity.md`.
