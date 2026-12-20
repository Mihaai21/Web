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