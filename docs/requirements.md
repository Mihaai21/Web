# Cerinte

## Roluri

- **Analist** (`analyst`): exploreaza seturile publicate, isi salveaza analizele si le trimite spre aprobare.
- **Administrator** (`admin`): vede toate seturile, le publica si aproba sau respinge analizele.

## Fluxuri si criterii de acceptare

### 1. Explorarea datelor
Analistul alege un set, filtreaza vanzarile, le sorteaza, vede totaluri si un grafic, apoi exporta rezultatul in CSV.
- Vede doar seturile publicate.
- Filtrele merg pe regiune, categorie si perioada.
- Trecand prin toate paginile, fiecare vanzare apare exact o data.

### 2. Salvarea unei analize
Analistul salveaza filtrele curente ca analiza si o trimite spre aprobare.
- Analiza noua are starea `draft`.
- Doar autorul o poate modifica, si doar cat timp este `draft`.

### 3. Aprobarea unei analize
Administratorul aproba sau respinge o analiza trimisa.
- Un analist care incearca sa aprobe primeste eroarea 403.
- O analiza care nu este `submitted` nu poate fi aprobata sau respinsa.

## Starile unei analize

draft -> submitted -> approved sau rejected

Starile `approved` si `rejected` sunt finale.

## Invariante

1. Un utilizator nu poate avea doua analize cu acelasi nume (index unic in baza de date).
2. Fiecare vanzare apare o singura data in lista, indiferent de pagina sau de filtre.
3. Calculul din Web Worker da acelasi rezultat ca pe firul principal.
4. Starea unei analize se schimba doar dupa schema de mai sus, verificata pe server.

## Serviciu extern

Cursul valutar RON-EUR, printr-un simulator local. Daca serviciul nu raspunde,
aplicatia afiseaza sumele in lei si un mesaj de eroare.