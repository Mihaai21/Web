# Platforma de analiza interactiva a datelor

Tehnologii Web 2026-2027 - Tema 8 | Echipa: Popescu Mihai, Pucerea Nicolas, Radu George Alexandru - grupa 1086

Aplicatie web pentru explorarea, filtrarea si vizualizarea seturilor mari de date.

**Pachete:** WRK (calcule in Web Worker), DBP (interogari pe volum mare de date)

**Tehnologii:** Node.js, Express, React, Vite, Sequelize, SQLite

## Instalare

Este nevoie de Node.js 24. In PowerShell, daca `npm` este blocat, folositi `npm.cmd`.

```
cd server
npm install
cd ../client
npm install
```

In folderul `server`, copiati `.env.example` cu numele `.env` si completati:

- `JWT_SECRET`: un text lung, generat cu `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `ANALYST_PASSWORD` si `ADMIN_PASSWORD`: parolele celor doua conturi de test

Apoi creati baza de date, din folderul `server`. Comanda sterge datele existente:

```
npm run seed
```

Rezulta 101.000 de vanzari sintetice si conturile `analist@test.ro` si `admin@test.ro`.

## Pornire in dezvoltare

In terminale separate:

| Folder | Comanda | Adresa |
|---|---|---|
| server | `npm run dev` | http://localhost:3001 |
| client | `npm run dev` | http://localhost:5173 |
| server | `npm run simulatorvalutar` | http://localhost:4000 (optional, pentru sume in euro) |

Aplicatia se deschide la http://localhost:5173.

## Pornire in productie

```
cd client
npm run build
cd ../server
npm start
```

Interfata si API-ul sunt impreuna la http://localhost:3001.

## Teste si masuratori

| Folder | Comanda | Ce face |
|---|---|---|
| server | `npm test` | teste de unitate si de integrare |
| server | `npm run coverage` | acoperirea codului |
| client | `npm test` | testele calculului |
| client | `npm run e2e` | teste End-to-end, in Microsoft Edge |
| server | `npm run load` | test de incarcare cu 5, 20 si 50 de utilizatori |
| server | `npm run benchmark` | interogari cu si fara indexuri (cu serverul oprit) |

## Demonstratie

1. Autentificare ca analist, filtrare Cluj si Electronice, grafic si export CSV.
2. Calculul pe firul principal (ceasul se opreste), apoi in Web Worker (ceasul merge).
3. Salvarea analizei si trimiterea ei spre aprobare.
4. Autentificare ca administrator, aprobarea analizei si publicarea unui set.
5. Oprirea simulatorului valutar: apare un mesaj, iar sumele raman in lei.

## Documentatie

- [Cerinte](docs/requirements.md)
- [Arhitectura](docs/architecture.md)
- [Teste](docs/testing.md)
- [Capacitate](docs/capacity.md)
- Pachete: [WRK](docs/packages/wrk.md), [DBP](docs/packages/dbp.md)
- Decizii: [ADR 1](docs/adr/0001-wrk.md), [ADR 2](docs/adr/0002-dbp.md)
