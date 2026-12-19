# Glockenspiel

Aplikacja do nauki gry na dzwonkach. Działa lokalnie w przeglądarce, bez serwera danych i logowania. Domyślny język to niemiecki austriacki. Menu DE pozwala wybrać PL lub EN. Przycisk Kind przełącza na tryb nauczyciela.

## Uruchomienie

Użyj Node.js 24 i npm. W katalogu repozytorium wykonaj kolejno

```sh
npm ci
npm run dev
```

Otwórz adres podany przez Vite. Tryb offline działa w wersji produkcyjnej po zakończeniu instalacji service workera na HTTPS lub localhost. Odśwież po pierwszym uruchomieniu. W przeglądarce obsługującej PWA możesz wybrać instalację aplikacji.

## Pory roku

W bibliotece wybierz porę roku obok kategorii. „Cały rok” pokazuje melodie bez oznaczeń sezonowych. Wybierz ponownie „Pory roku”, żeby wyświetlić wszystkie sezony. W trybie nauczyciela otwórz melodię i przejdź do Ustawienia → Pory roku. Możesz zaznaczyć kilka sezonów lub wybrać „Cały rok”, aby usunąć oznaczenia. Przypisania zapisują się w tej przeglądarce i trafiają do eksportu JSON.

## Ćwiczenie i druk

W czterech melodiach świątecznych przełącznik z gitarą pokazuje akordy i włącza ich krótkie odtwarzanie przy każdej zmianie. Symbole trafiają też na wydruk. [Wykaz opracowań](docs/akordy.md) zawiera źródła i objaśnienia.

Spacja uruchamia i wstrzymuje odtwarzanie w widoku nut oraz na pełnym ekranie. Suwak i przyciski pozwalają ustawić tempo od 30 do 400 BPM.

**Pętla A–B** pozwala ćwiczyć dowolny fragment. Wybierz A–B obok przycisku Stop, a potem kliknij lub dotknij pierwszej i ostatniej nuty. Niebieskie zaznaczenie od razu zagra w pętli, łącznie z obiema nutami i pauzami po drodze. Możesz wskazać tę samą nutę dwa razy. Stop wraca do początku fragmentu. Ponowne wybranie A–B usuwa zaznaczenie i przywraca poprzedni zakres taktów. Przeglądarka pamięta pętlę osobno dla każdej melodii.

W tej samej przeglądarce aplikacja pamięta zakładkę, wyszukiwanie, filtry, układ i pozycję przewijania biblioteki. Dla każdej melodii zachowuje ostatnią nutę, tempo, tonację, powiększenie i zakres ćwiczenia. Po zamknięciu karty wracasz do otwartej partytury z wstrzymanym odtwarzaniem. Strzałka powrotu pozostawia aplikację w bibliotece. Przycisk Stop ustawia kursor na początku ćwiczenia. Zapamiętywanie ostatniej nuty możesz wyłączyć w Ustawienia → Ćwicz.

Domyślnie usłyszysz MIDI Glockenspiel (General MIDI, program 10). Na liście nad nutami możesz wybrać także fortepian, marimbę lub wibrafon. Próbki działają offline. Źródło i licencję znajdziesz w [public/credits.txt](public/credits.txt).

Rolka myszy przewija nuty. Aby zmienić powiększenie, przytrzymaj Ctrl (Strg) i obróć rolkę. Na ekranie dotykowym użyj dwóch palców. Przeciągaj zapis, aby go przesuwać. Kliknięcie przycisku z procentami przywraca dopasowanie do ekranu. Na pełnym ekranie porusz myszą lub dotknij ekranu, aby pokazać sterowanie. Przy imporcie ABC i MusicXML aplikacja korzysta z podziałów na systemy. Gdy ich brak, grupuje po cztery takty, dołączając przedtakt do pierwszej grupy.

Wybierz kartę lub przycisk odtwarzania. Kliknięcie nuty ustawia pozycję i odtwarza dźwięk. Podczas gry przenosi odtwarzanie we wskazane miejsce. Użyj strzałek przy odtwarzaczu, żeby ćwiczyć krokowo. Kliknij BPM, aby przywrócić tempo. Ustawienia zawierają zakres taktów, wybór fraz i części, głośność, odliczanie i metronom. Przycisk pętli odnosi się do aktywnego zakresu. Na węższych ekranach dodatkowe funkcje są w menu „…”. W trybie nauczyciela dostępne są dodatkowo oznaczenia, podziały i ocena trudności. Numery sztabek rosną według wysokości.

Na pasku kliknij znak zgodności lub ostrzeżenie, żeby porównać zakres melodii z instrumentem. Domyślne dzwonki mają 25 sztabek od g do g² (G3–G5). W panelu Tonacja możesz wybrać inny zestaw, odznaczyć brakujące sztabki i sprawdzić, w jakich tonacjach można zagrać melodię.

Wydruk zawsze obejmuje cały utwór, niezależnie od pętli ćwiczeń. W bibliotece kliknij Drukuj, zaznacz utwory i otwórz podgląd. Wybierz edytowany tytuł, układ i podpisy. Papier, orientacja i margines są wspólne dla zadania. Ostateczne podziały stron zależą od przeglądarki. Ustaw w niej ten sam papier i skalę 100%, wyłącz systemowe nagłówki i stopki. Aplikacja nie wysyła danych do drukarni.

## Dane i prywatność

[Raport 19 melodii](docs/repertuar.md) · [Architektura i format](docs/model.md) · [TODO](TODO.md)

Biblioteka zawiera 19 melodii dostępnych od razu. Dodatkowe utwory można zaimportować w trybie nauczyciela. Import pozostaje w localStorage konkretnego profilu i adresu. Czyszczenie danych witryny usuwa importy. Zachowaj oryginalny JSON. Nie udostępniaj publicznie prywatnego HTML ani paczki JSON.

## Testy i wydanie

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright użyje systemowego Chromium, jeśli jest dostępny. Testy sprawdzają wszystkie 19 wbudowanych utworów, również po przejściu w tryb offline. Wyniki wizualne i wydruki testowe są w test-results. W katalogu dist znajdziesz statyczną witrynę. Vite używa względnych ścieżek, również dla /song-base/. W GitHub Settings → Pages wybierz GitHub Actions. Po kontroli praw oraz przesłaniu kodu na main workflow uruchamia testy i publikuje wyłącznie dist. Pull request tylko sprawdza projekt.

Opcjonalnie po kompilacji można przygotować prywatny HTML przez `npm run bundle:private -- ../song-base-sources/repertuar.private.json`. Wynikiem jest ignorowany przez Git plik private/Glockenspiel.html. Otwórz pobraną kopię w aktualnej przeglądarce obsługującej moduły JavaScript. W tej wersji nie jest potrzebny service worker. Skrypt `node scripts/offline.mjs` sprawdza prywatną paczkę 19 melodii bez połączenia z siecią.

[Akordy kontrolne i źródła opracowań](docs/akordy.md)
