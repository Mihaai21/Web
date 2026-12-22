# Pachetul DBP: interogari pe volum mare de date

## Cum se repeta masuratoarea

Cu serverul oprit, din folderul `server`:

- `npm run seed` creeaza aceleasi 101.000 de vanzari de fiecare data;
- `npm run benchmark` sterge indexurile, masoara, le creeaza la loc si masoara din nou.

Fiecare interogare ruleaza de 20 de ori si pastram mediana.

Mediu: AMD Ryzen 7 7435HS, 16 GB RAM, Windows 11, Node.js 24, SQLite 3.52.

## Rezultate

| Interogare | Fara indexuri | Cu indexuri | De cate ori mai rapid |
|---|---:|---:|---:|
| Prima pagina, sortata dupa data | 14,5 ms | 1,1 ms | 13 |
| Filtru regiune + categorie | 13,3 ms | 1,1 ms | 12 |
| Ultima pagina (offset mare) | 333,2 ms | 6,0 ms | 56 |
| Sortare dupa suma | 13,5 ms | 1,2 ms | 11 |

## Planul interogarii

- Inainte: `SCAN Record + USE TEMP B-TREE FOR ORDER BY`. Baza de date citeste tot tabelul, apoi sorteaza.
- Dupa: `SEARCH Record USING INDEX ...`. Merge direct la randurile cautate, in ordinea indexului.

## Optimizare

| Index | Coloane | La ce ajuta |
|---|---|---|
| idx_records_data | DatasetId, date | lista sortata dupa data, filtrul pe perioada |
| idx_records_suma | DatasetId, amount | sortarea dupa suma |
| idx_records_filtre | DatasetId, region, category, date | filtrele pe regiune si categorie |
| idx_records_totaluri | DatasetId, region, category, date, amount | totalurile pentru grafic, fara a citi tabelul |

## Paginare corecta

Sortam dupa coloana aleasa si apoi dupa `id`, care este unic. Ordinea este mereu
aceeasi, deci fiecare vanzare apare o singura data.

`id` se sorteaza in aceeasi directie cu coloana aleasa. Cu directii diferite, SQLite nu putea
citi direct din index, iar o pagina din mijloc dura aproximativ 150-160 ms. Problema a aparut la testul
de incarcare; efectul corecturii este in `docs/capacity.md`.

## Limite

- Indexurile maresc baza de date de la aproximativ 6,5 MB la 19 MB.
- Un index nepotrivit poate incetini: sortarea dupa cantitate, fara index propriu, a crescut de la aproximativ 13 ms la 270 ms. De aceea permitem sortarea doar dupa data si suma.
- Sortarea dupa suma impreuna cu filtre care gasesc putine vanzari poate ajunge la 280 ms.
- Paginile indepartate raman mai lente decat prima.