# Arhitectura

## Schita
`````````````````````````````````````````````````````````````````````````````
Browser (React) -> API (Express) -> Sequelize -> SQLite
                        |
                        +-> simulator curs valutar
`````````````````````````````````````````````````````````````````````````````
Interfata si API-ul sunt servite de la aceeasi adresa, deci nu este nevoie de CORS.
In dezvoltare, Vite trimite cererile `/api` catre server. In productie, Express trimite si
interfata construita, din `client/dist`.

## Schema bazei de date

```mermaid
erDiagram
  Users ||--o{ Analyses : creeaza
  Datasets ||--o{ Records : contine
  Datasets ||--o{ Analyses : "folosit in"
```

| Tabel | Coloane principale | Reguli |
|---|---|---|
| Users | email, passwordhash, role | email unic |
| Datasets | name, description, published | nume unic |
| Records | date, region, category, product, quantity, unitPrice, amount | campuri obligatorii |
| Analyses | name, config, status | (UserId, name) unic |

## Rute API

| Metoda | Ruta | Cine | Ce face |
|---|---|---|---|
| POST | /api/auth/login | oricine | autentificare |
| POST | /api/auth/logout | autentificat | iesire din cont |
| GET | /api/auth/me | autentificat | utilizatorul curent |
| GET | /api/datasets | autentificat | catalogul de seturi |
| PATCH | /api/datasets/:id | admin | publica sau ascunde un set |
| GET | /api/datasets/:id/records | autentificat | vanzari cu filtre, sortare, paginare |
| GET | /api/datasets/:id/summary | autentificat | totaluri pentru grafic |
| GET | /api/datasets/:id/amounts | autentificat | sumele pentru calculul din browser |
| GET | /api/datasets/:id/export | autentificat | export CSV |
| GET | /api/analyses | autentificat | analizele proprii; adminul vede si ce e trimis |
| POST | /api/analyses | analist | salveaza o analiza |
| PATCH | /api/analyses/:id | autorul | modifica o analiza `draft` |
| POST | /api/analyses/:id/submit | autorul | trimite spre aprobare |
| POST | /api/analyses/:id/approve | admin | aproba |
| POST | /api/analyses/:id/reject | admin | respinge |
| GET | /api/exchange-rate | autentificat | cursul RON-EUR |

## Erori

Toate erorile au forma `{ "error": "mesaj" }`.

- 400: date invalide
- 401: neautentificat
- 403: fara drepturi
- 404: nu exista (sau set nepublicat, pentru analist)
- 409: conflict (nume duplicat, stare nepermisa)
- 503: serviciul extern nu raspunde

## Serviciul extern de curs valutar

Contract: `GET {EXCHANGE_URL}` raspunde cu `{ "currency": "EUR", "rate": 5.3488 }`,
unde `rate` arata cati lei costa un euro. Folosim un simulator local, pe portul 4000.

Asteptam cel mult 2 secunde. Daca serviciul nu raspunde sau trimite date gresite,
API-ul intoarce 503, iar restul aplicatiei functioneaza normal, cu sumele in lei.

## Securitate

Parolele se pastreaza doar ca hash (bcrypt). Dupa autentificare, serverul trimite
un token JWT intr-un cookie `httpOnly`, pe care codul JavaScript din pagina nu il poate citi. Cookie-ul este si `sameSite: strict`,
deci alte site-uri nu pot trimite cereri in numele utilizatorului.

Drepturile se verifica pe server la fiecare cerere. Sequelize parametrizeaza interogarile.
Secretele stau in `.env`, care nu ajunge in Git.

## Sarcina estimata

- 100.000 de vanzari in setul principal.
- 20 de utilizatori simultani in mod obisnuit; testam cu 5, 20 si 50.
- Majoritatea cererilor sunt citiri: liste filtrate si totaluri.
- Obiectiv: p95 sub 500 ms si sub 1% erori la 20 de utilizatori.