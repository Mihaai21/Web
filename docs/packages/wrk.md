# Pachetul WRK: calcul in Web Worker

## Calculul

Calculam vanzarea medie si intervalul ei de incredere de 95%, prin metoda bootstrap:
extragem la intamplare, cu repetitie, atatea vanzari cate sunt in set si calculam media.
Repetam de 5.000 de ori si pastram intervalul in care se afla 95% dintre medii.
Pentru 100.000 de vanzari inseamna 500 de milioane de extrageri.

## Cum se repeta masuratoarea

1. Pornim serverul si clientul si intram in ecranul Explorare, fara filtre.
2. Apasam pe rand "Calculeaza pe firul principal" si "Calculeaza in Web Worker", de trei ori fiecare.
3. Pagina trebuie sa ramana vizibila: browserul incetineste paginile ascunse.

- Durata: timpul de la pornirea calculului pana la rezultat, fara descarcarea datelor.
- Pagina blocata: verificam pagina la fiecare 10 ms si retinem cea mai lunga pauza.

## Rezultate

100.000 de vanzari, trei rulari pentru fiecare varianta:

| Rulare | Durata, fir principal | Pagina blocata | Durata, Web Worker | Pagina blocata |
|---|---:|---:|---:|---:|
| 1 | 4558 ms | 4558 ms | 4631 ms | 12 ms |
| 2 | 4567 ms | 4567 ms | 4680 ms | 12 ms |
| 3 | 4587 ms | 4587 ms | 4607 ms | 12 ms |
| Mediana | 4567 ms | 4567 ms | 4631 ms | 12 ms |

Pe firul principal, pagina este blocata pe toata durata calculului. Cu worker, cea mai lunga
pauza este de 12 ms, adica aproape de intervalul de verificare de 10 ms.
Calculul nu devine mai rapid: in worker dureaza cu aproximativ 1,4% mai mult.

## Rezultat corect

Toate rularile dau media 2.956,62 RON si intervalul 2.917,28 - 2.995,84 RON.
Ambele variante folosesc aceeasi functie (`bootstrap.js`), aceleasi date, in aceeasi ordine,
si aceeasi samanta pentru numerele aleatoare.

## Decizii

- Transferul datelor: serverul trimite doar sumele, nu vanzarile intregi. Lista este copiata
  catre worker prin `postMessage`.
- Mesaje: unul cu datele, spre worker, si unul cu rezultatul, inapoi.
- Memorie: pornim un worker pentru fiecare calcul si il oprim la final cu `terminate()`.

## Limite

- Pornirea worker-ului si copierea datelor costa timp, deci pentru calcule scurte nu merita.
- In timpul calculului exista doua copii ale listei de sume.
- Calculul nu afiseaza progresul si nu poate fi anulat.
- Duratele depind de calculator si de browser.
