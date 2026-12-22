# Capacitate si test de incarcare

## Obiectiv

La 20 de utilizatori simultani: p95 sub 500 ms si sub 1% erori.

## Cum se repeta testul

Din folderul `server`: `npm run load`. Dureaza aproximativ un minut si jumatate.

Testul creeaza baza de date separata `load.sqlite` (101.000 de vanzari), porneste serverul
in modul productie, pe portul 3201, si foloseste Autocannon cu 5, 20 si 50 de utilizatori,
cate 20 de secunde. Baza de date obisnuita nu este modificata.

Fiecare utilizator trimite cel mult o cerere pe secunda:

| Cerere | Pondere |
|---|---:|
| lista de vanzari cu filtre | 50% |
| pagina oarecare, sortata descrescator dupa data sau suma | 25% |
| totaluri pentru grafic | 20% |
| salvarea unei analize | 5% |

Mediu: AMD Ryzen 7 7435HS, 16 GB RAM, Windows 11 Pro, Node 24.19. Autocannon ruleaza pe acelasi
calculator cu serverul, deci rezultatele nu se compara cu cele de pe alt calculator.

## Prima masuratoare: obiectiv neatins

| Utilizatori | Cereri/s | p50 | p95 | Erori | CPU mediu | Memorie |
|---:|---:|---:|---:|---:|---:|---:|
| 5 | 5,0 | 261 ms | 638 ms | 0% | 27% | 97 MB |
| 20 | 18,1 | 615 ms | 1551 ms | 0% | 73% | 94 MB |
| 50 | 20,1 | 2601 ms | 3672 ms | 0% | 100% | 108 MB |

CPU: 100% inseamna un nucleu ocupat complet.

Cauza: listele sortate descrescator foloseau `ORDER BY amount DESC, id ASC`. Directiile diferite
nu se potrivesc cu indexul, deci SQLite sorta suplimentar. O pagina din mijloc dura
aproximativ 150-160 ms, iar celelalte cereri asteptau dupa ea.

Corectura: `id` se sorteaza in aceeasi directie cu coloana aleasa. Ordinea ramane fixa,
deci paginarea nu pierde si nu repeta vanzari.

## Dupa corectura: obiectiv atins

| Utilizatori | Cereri/s | p50 | p95 | Erori | CPU mediu | Memorie |
|---:|---:|---:|---:|---:|---:|---:|
| 5 | 5,0 | 61 ms | 110 ms | 0% | 6% | 95 MB |
| 20 | 20,0 | 169 ms | 270 ms | 0% | 21% | 93 MB |
| 50 | 50,0 | 406 ms | 602 ms | 0% | 48% | 109 MB |

## Capacitate estimata

Obiectivul este respectat la 20 de utilizatori si depasit la 50 (602 ms). Intre aceste niveluri
estimam o limita de aproximativ 40 de utilizatori, dar nu am masurat-o.

## Blocaj posibil

Interogarile folosesc o singura conexiune SQLite, deci asteapta una dupa alta. Cele mai grele
raman totalurile: aproximativ 13-40 ms fiecare, pentru ca citesc toate vanzarile setului.
Daca ar fi nevoie de mai multi utilizatori, am pastra totalurile in memorie (cache), pentru ca
vanzarile nu se modifica, sau am trece la un server de baze de date, precum PostgreSQL.

## Limite

- Utilizatorii trimit cererile in acelasi moment, deci latenta este mai mare decat in practica.
- Toti folosesc acelasi cont, iar autentificarea si exportul nu sunt masurate.
- Fiecare nivel dureaza 20 de secunde; la 5 utilizatori sunt doar 100 de cereri.
