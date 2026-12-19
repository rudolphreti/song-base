# Architektura i model v1

React i TypeScript obsługują widoki w App.tsx. Stan i preferencje są oddzielone w settings.ts (Zustand z persist). Adres witryny i profil przeglądarki wyznaczają zakres zapisu. i18n.ts mapuje klucze na niemiecki, polski i angielski. Do późniejszej synchronizacji należy zastąpić warstwę przechowywania i rozwiązywać konflikty po identyfikatorach. Nie ma backendu ani telemetrii.

Silnik music.ts jest niezależny od Reacta, VexFlow i Tone.js. Score.tsx rysuje SVG z osobnymi polami kliknięcia i podpisami. W prototypie sprawdzono w Chromium ustawianie TickContext, Annotation i dostęp do pojedynczej grupy SVG. W produkcji podpisy są osobnymi elementami text. Wiersze o tej samej liczbie pełnych taktów mają wyrównane kolumny. Przedtakt dostaje własne miejsce. Przy różnej liczbie taktów wolne miejsce rozkłada się proporcjonalnie do czasu trwania. Pozycje nut wynikają z rytmu danego taktu i miejsca potrzebnego na znaki oraz podpisy. Każda fraza zaczyna nowy wiersz. Na małych ekranach wiersze dzielą się na granicach taktów. Zmiana skali nie zmienia podziałów. Ekran i wydruk współdzielą renderer. audio.ts rozwija przebieg, planuje ataki z wyprzedzeniem 90 ms według czasu Web Audio i odczytuje pozycję z tego samego zegara. Tone.js aktywuje kontekst po geście. soundfont.ts odtwarza lokalne próbki FluidR3 GM. W razie błędu dekodowania MP3 włącza się synteza addytywna.

## Dodawanie melodii

Przykład zawiera [song-01.json](../src/data/song-01.json). Skopiuj go poza repozytorium, zmień id i title. Ustaw publish oraz verified na false. Zaimportuj go lokalnie. Podczas przygotowywania publicznej wersji dopiero po sprawdzeniu praw ustaw publish na true i umieść osobny plik JSON w src/data. Prebuild sprawdza schemat i unikalność id utworów. Nie trzeba zmieniać komponentów.

- Utwór ma version 1, id, title, aliases, composer, category (0 dziecięce, 1 świąteczne, 2 klasyka, 3 film, 4 pop), opcjonalne difficulty 1–3, key w angielskiej pisowni, tempo 30–400, unit w tickach, source, verified, publish, measures i phrases.
- Takt ma unikalne w utworze id, meter i notes. start i repeat wskazują początek i koniec repetycji, ending początek wolty 1 lub 2. partial oznacza jawny fragment. Krótszy pierwszy takt może być przedtaktem.
- Opcjonalne pole utworu `daCapoAlFine` podaje liczbę początkowych taktów do ponownego wykonania na końcu całości. Przykładowo wartość 4 umieszcza „Fine” przy końcu taktu 4 i „D.C. al Fine” przy końcu zapisu. Powrót wykonuje się raz, bez kolejnych repetycji. Przy wyborze krótszego zakresu ćwiczeń aplikacja pomija powrót.
- Opcjonalne pole zdarzenia `chord` opisuje zmianę harmonii. [Źródła i sposób sprawdzania akordów](akordy.md) podają miejsca zmian względem melodii.
- Opcjonalne pole `seasons` jest tablicą wartości `spring`, `summer`, `autumn`, `winter`. Brak pola lub pusta lista oznacza utwór całoroczny.
- Zdarzenie zawiera id, pitches, ticks, den, dots i tie. Ćwierćnuta ma 5040 ticków, den określa mianownik wartości przed kropkami, np. 8. tuple [3,2] oznacza trzy nuty w czasie dwóch, na każdej nucie grupy. Pusta lista pitches oznacza pauzę, opcjonalne percussion zdarzenie rytmiczne. step jest odległością diatoniczną od C4 (0), alter to odchylenie w półtonach. H4 ma step 6 i alter 0, B4 w niemieckiej pisowni ma step 6 i alter -1.
- Fraza ma id, indeks pierwszego taktu from liczony od zera, section, motif i opcjonalne related wskazujące podobną frazę. Pierwsza zaczyna się w takcie o indeksie 0. Domyślny podział odpowiada początkom fraz. Import porównuje ciągi wysokości i rytmów, nie rozpoznaje wszystkich odmian motywów.
- Import wczytuje obiekt lub tablicę JSON, pojedynczy utwór ABC z metrum, tonacją i pełnymi taktami albo nieskompresowany MusicXML partwise z jedną partią i głosem. Obsługa dotyczy prostych zapisów szkolnych. Nie konwertuje dowolnych partytur wielogłosowych, ozdobników, zmian tonacji, zagnieżdżonych repetycji, MXL ani poleceń Da Capo. Sprawdź wynik przed lekcją.

Przykład pliku cwiczenie.abc

```abc
X:1
T:Schodki
M:4/4
L:1/4
K:C
CDEF|G2G2|
FEDC|C4|]
```
