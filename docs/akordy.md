# Akordy kontrolne

Przełącznik z gitarą włącza symbole na ekranie i wydruku oraz krótkie brzmienie gitary akustycznej GM 25 w punktach zmiany harmonii. Domyślnie jest wyłączony. Ustawienie zostaje w przeglądarce. Kliknięcie nuty z symbolem pozwala sprawdzić współbrzmienie. Pozostałe nuty grają samodzielnie.

W JSON pole opcjonalne `chord` należy do zdarzenia w `measures[].notes[]`. Nazwa używa pisowni międzynarodowej, np. `B`, `Bb`, `F#m`, `G7`. W polskim i niemieckim nazewnictwie B i Bb są wyświetlane jako H i B. Po transpozycji symbol i dźwięk zmieniają się razem. Kolejny taki sam akord w odtwarzanej sekwencji jest pomijany. Na początku repetycji można powtórzyć oznaczenie, gdy za drugim razem harmonia dochodzi z innego miejsca.

## Materiały porównawcze

Wszystkie wpisy są uproszczonymi opracowaniami dla melodii w tej bibliotece. Wersje różnią się tonacją, rytmem, długością i kolejnością fragmentów. Linki wskazują wykorzystane materiały. Tam, gdzie źródło zawiera tylko partię instrumentalną, dobór pełnych akordów jest interpretacją. Własne propozycje wymagają oceny słuchowej.

| Utwór | Podstawa opracowania |
|---|---|
| Ode an die Freude | [Fortepian](https://github.com/HoMinhNhat123/GuitarConversion/blob/HEAD/samples/ode-to-joy-piano.ly), początek i powrót tematu. Środkowa fraza opracowana osobno. |
| Bruder Jakob | [Kanon](https://github.com/TimoWintz/piano-practice/blob/HEAD/repertoire/sources/frere-jacques.ly), własna redukcja do C i G7. |
| O du lieber Augustin | [Lewa ręka](https://github.com/arbitrary-dev/piano-sheets/blob/HEAD/src/lieber-augustin.ly), C i G7. |
| Alle meine Entchen | [Linia basu](https://github.com/hbr/music/blob/HEAD/src/kinderlieder/alle-meine-entchen.ly) w C-dur. |
| Happy Birthday | [Zapis harmonii](https://github.com/jacques-menu/musicformats/blob/HEAD/musicxmlfiles/harmonies/validated_harmonies/HappyBirthday.ly) dla początkowej frazy, własne zakończenie w układzie 4/4. |
| Hallo du! | Własna propozycja w F-dur, z pominięciem klaskania. |
| Adeste fideles | [ChordPro](https://github.com/dsmithco/worship-chordpro/blob/HEAD/songs/O/o-come-all-ye-faithful/adeste-fideles.cho), z G-dur do C-dur. |
| Kling, Glöckchen | [Goldbirds](https://github.com/goldbirds-songbook/goldbirds-songbook.github.io/blob/HEAD/src/content/docs/Weihnachten/kling-gloeckchen.md), do końca dostępnego fragmentu. |
| In der Weihnachtsbäckerei | [Goldbirds](https://github.com/goldbirds-songbook/goldbirds-songbook.github.io/blob/HEAD/src/content/docs/Weihnachten/in-der-weihnachtsbaeckerei.md), refren i zwrotka w C-dur. |
| Jingle Bells | [Akordy](https://github.com/ljgago/typst-chords/blob/HEAD/examples/jingle-bells.typ), refren przed zwrotką. |
| An der schönen blauen Donau | [ABC](https://github.com/SBurrell23/Sheets/blob/HEAD/songs/classical/blue-danube.abc), układ walca w A-dur z dostosowaną kadencją. |
| Eine kleine Nachtmusik | [Mutopia, wiolonczela](https://github.com/MutopiaProject/MutopiaProject/blob/HEAD/ftp/MozartWA/KV525/eine-kleine-nachtmusik-mvt1/eine-kleine-nachtmusik-mvt1-lys/cello.ly), redukcja na podstawie basu i melodii. |
| Der Hölle Rache | Własna redukcja w d-moll. Szczególnej uwagi wymagają przebiegi chromatyczne. |
| He’s a Pirate | [Trzecia wiolonczela](https://github.com/cellist/Lilypond-Sheet-Music/blob/HEAD/Vlc%2C%20Vlc%2C%20Vlc/Badelt%2C%20Klaus/He%27s%20a%20Pirate/v3.ily), przeliczenie basu z e-moll na a-moll i własne rozwinięcie. |
| The Pink Panther | [MusicXML](https://github.com/3AM-Studios/Practice_Pad/blob/HEAD/assets/songs/the-pink-panther.musicxml), z e-moll do a-moll, własne zakończenie. |
| Axel F | [Linia basu, wzorce 02–03](https://github.com/PeterLemon/SNES/blob/HEAD/SPC700/Axel-F/Axel-F_spc.asm), dostosowanie do a-moll i dwudźwięków w drugiej części. |
| Popcorn | [Opracowanie wielogłosowe ABC](https://github.com/avalkon/music/blob/HEAD/songs/Condensed%20Music/5%20Parts/Popcorn.abc), porównanie arpeggiów z melodią i własne przejścia w a-moll. |
| Oxo la Terre | Własna propozycja w h-moll z chromatycznym zakończeniem. |
| Universal Theme | Własna propozycja w F-dur. |

Testy sprawdzają zgodność dźwięku przy wejściu akordu, transpozycję, pomijanie powtórzeń oraz liczbę wyzwalanych próbek. Nie potwierdzają zgodności z konkretnym nagraniem.
