# Akordy kontrolne

Przełącznik z gitarą włącza symbole na ekranie i wydruku oraz krótkie brzmienie gitary akustycznej GM 25 w punktach zmiany harmonii. Domyślnie jest wyłączony. Ustawienie zostaje w przeglądarce. Kliknięcie nuty z symbolem pozwala sprawdzić współbrzmienie. Pozostałe nuty grają samodzielnie.

W JSON pole opcjonalne `chord` należy do zdarzenia w `measures[].notes[]`. Nazwa używa pisowni międzynarodowej, np. `B`, `Bb`, `F#m`, `G7`. W polskim i niemieckim nazewnictwie B i Bb są wyświetlane jako H i B. Po transpozycji symbol i dźwięk zmieniają się razem. Kolejny taki sam akord w odtwarzanej sekwencji jest pomijany. Na początku repetycji można powtórzyć oznaczenie, gdy za drugim razem harmonia dochodzi z innego miejsca.

Symbole oznaczają miejsce zmiany harmonii. Dźwięk melodii w tym momencie może być opóźnieniem. Przykładowo w szóstym takcie „Jingle Bells” na pierwszej miarze nad F wchodzi C-dur, a F rozwiązuje się na E. W siódmym takcie na pierwszej miarze nad E wchodzi D7 i melodia schodzi do D. Przesunięcie obu oznaczeń na drugi dźwięk zmieniłoby rytm harmoniczny.

## Materiały porównawcze

Numery taktów liczymy jak w aplikacji, z ewentualnym przedtaktem. Linki prowadzą do konkretnych zapisów wykorzystanych przy korekcie. Redukcja wielogłosu do symboli gitarowych wymaga wyboru składników i momentu zmiany. W utworach z kilku źródeł wybrano wariant odpowiadający frazom lokalnej melodii. Dla „Hallo du!” i „Oxo la Terre” nie udało się potwierdzić harmonii w niezależnych nutach.

| Utwór | Źródło i decyzje muzyczne |
|---|---|
| Ode an die Freude | [Melodia i akordy w C-dur][ode] oraz [wariant w D-dur][ode2]. C i G7 w temacie, Dm w środkowej frazie. W taktach 4, 8 i 16 zmiana na długiej nucie po rytmie punktowanym. |
| Bruder Jakob | Kanon bez gitary. |
| O du lieber Augustin | [Partia fortepianu][aug] oraz [zapis w F-dur][aug2]. Oba potwierdzają dotychczasowe C i G7 w naszej tonacji. |
| Alle meine Entchen | [Partia basu][duck]. Dwie ostatnie pary taktów mają bas G–C. Pod powtarzanym F zastosowano G7. |
| Zum Geburtstag | [Melodia z basem w C-dur][birthday] i [zapis akordowy][birthday2]. Po dwóch G pierwsze C na A. Zachowano szkolne metrum 4/4 i zmiany w połowie taktów 3, 6 i 12. |
| Hallo du! | Własna propozycja w F-dur. Powtarzany motyw opiera się na F i C7. Druga część wprowadza B-dur (międzynarodowo B♭). Klaskanie bez gitary. |
| Adeste fideles | [Czterogłos z 1916 roku][adeste] i [wersja z akordami][adeste2]. W C-dur użyto m.in. D7 jako dominanty prowadzącej do G. Uproszczono ruch głosów wewnętrznych. |
| Kling, Glöckchen | [Akompaniament w D-dur][kling] i [wariant w F-dur][kling2]. Przeniesiono do C-dur. D7 otwiera frazę w takcie 9. Zakończenie na G wynika z braku powtórki refrenu w źródłowej melodii. |
| In der Weihnachtsbäckerei | [Wersja w G-dur][back] i [wersja w C-dur][back2]. Uwzględniono przedtakt, zmiany na pierwszą i trzecią miarę refrenu oraz Dm przed G w zwrotkach. |
| Jingle Bells | [Akordy wpisane w nuty][jingle], [drugi wariant][jingle2]. W bibliotece refren poprzedza zwrotkę. C7 przygotowuje F, a D7 prowadzi do G7. |
| An der schönen blauen Donau | [Temat walca][blue] oraz [wariant w A-dur][blue2]. W lokalnym zapisie Fis brzmi długo nad dominantą, dlatego użyto E9. Przy rozwiązaniu do toniki słychać A6. |
| Eine kleine Nachtmusik | [Partytura smyczkowa KV 525][serenade] i [temat w C-dur][serenade2]. Porównano oba głosy skrzypiec, altówkę i bas. Ujednolicono temat oraz repryzę, uwzględniono przetworzenie z naprzemiennymi F i C7 oraz dominanty w kadencjach. |
| Der Hölle Rache | [Partytura operowa KV 620, aria nr 14][aria]. Podstawą redukcji są głos Królowej Nocy, smyczki i bas. Przykładowo pod koloraturą w taktach 25–28 wybrano C–Dm–F–B♭. W taktach 59–61 oraz 65–67 występują dwa podejścia przez akordy zmniejszone. Melodia kończy się przed instrumentalnym zakończeniem arii. |
| He’s a Pirate | [Trio wiolonczelowe][pirate] oraz [zapis w 6/8][pirate2]. Każda połowa taktu tria odpowiada jednemu taktowi 3/4 w pierwszym temacie. Dopasowano tryby akordów do a-moll i dwa zakończenia repetycji. |
| The Pink Panther | [Temat z akordami][pink] i [symbole MusicXML][pink2]. Po przeniesieniu z e-moll do a-moll użyto Am7, F7♯11 i B♭7♯11. Na końcu pozostaje Am7 bez dodatkowych zmian na każdym powtórzeniu. |
| Axel F | [Bas i głos główny][axel] oraz [druga część][axel2]. Pierwsza część jest redukcją riffu do a-moll. W drugiej o zmianie między A a Am decydują zapisane dwudźwięki z Cis albo C. |
| Popcorn | [Opracowanie wielogłosowe][pop]. Porównano arpeggia, bas i głos klarnetu. W a-moll pierwsze zejście prowadzi przez G i F do Am. Druga część wprowadza Em i D. |
| Oxo la Terre | Własna propozycja. W centrum jest h-moll (Bm w JSON), z G w odpowiedzi i Fis7 przed powrotem. W zakończeniu wykorzystano F naturalne jako septymę G7. |
| Universal Theme | [Redukcja fanfary w ABC][universal]. Po transpozycji o cały ton utrzymano F pod powtarzanym motywem. Końcowy ruch basu i melodii prowadzi przez D♭6 i E♭ do F. |

Testy obejmują położenie wybranych zmian w taktach, zgodność symboli i odtwarzanych dźwięków po transpozycji, repetycje oraz układ podpisów. Porównanie opiera się na nutach i nie stanowi niezależnej weryfikacji słuchowej.

[ode]: https://github.com/SBurrell23/Sheets/blob/HEAD/songs/classical/ode-to-joy.abc
[ode2]: https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/HEAD/wikifonia-dataset/original-abc/LudwigvanBeethovenHenryvanDykeJoyfulJoyfulWeAdoreThee.abc
[aug]: https://github.com/arbitrary-dev/piano-sheets/blob/HEAD/src/lieber-augustin.ly
[aug2]: https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/HEAD/wikifonia-dataset/original-abc/MarxAugustinAchDuLieberAugustin.abc
[duck]: https://github.com/TimoWintz/piano-practice/blob/HEAD/repertoire/sources/alle-meine-entchen.ly
[birthday]: https://github.com/JosePedroDias/musicnot/blob/HEAD/songs/Happy_Birthday.abc
[birthday2]: https://github.com/tintinheo/management-tool/blob/HEAD/MyGuitarPlayer/app/src/main/assets/songs/05_happy_birthday.cho
[adeste]: https://github.com/ChurchApps/WorshipCommonsContent/blob/HEAD/songs/la/adeste-fideles-yGo9po6GLcI/sources/tune.abc
[adeste2]: https://github.com/Musikpiraten/public-domain-season-songs/blob/HEAD/herbei_o_ihr_glaeub_gen_adeste_fideles-einstimmig.ly
[kling]: https://github.com/CrispStrobe/crisp_notation/blob/HEAD/packages/crisp_notation_core/test/data/ly_roundtrip/kling-gloeckchen.ly
[kling2]: https://github.com/Musikpiraten/public-domain-season-songs/blob/HEAD/kling_gloeckchen_klingelingeling.ly
[back]: https://github.com/wudwor/akkordy/blob/HEAD/nemske/in-der-weihnachtsbaeckerei.md
[back2]: https://github.com/ratnanil/Songs/blob/HEAD/04_Weihnachten/in_der_weihnachtsbaeckerei.qmd
[jingle]: https://github.com/avnerdorman/abc-solfege-tool/blob/HEAD/songs/Jingle_Bells_G.abc
[jingle2]: https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/HEAD/wikifonia-dataset/original-abc/JamesLordPierpontJingleBells.abc
[blue]: https://github.com/SBurrell23/Sheets/blob/HEAD/songs/classical/blue-danube.abc
[blue2]: https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/HEAD/wikifonia-dataset/original-abc/JohannStraussBlueDanubebyJonAnderson.abc
[serenade]: https://github.com/MutopiaProject/MutopiaProject/tree/HEAD/ftp/MozartWA/KV525/eine-kleine-nachtmusik-mvt1/eine-kleine-nachtmusik-mvt1-lys
[serenade2]: https://github.com/SBurrell23/Sheets/blob/HEAD/songs/classical/eine-kleine-nachtmusik.abc
[aria]: https://github.com/MutopiaProject/MutopiaProject/blob/HEAD/ftp/MozartWA/KV620/magicflute-14-aria/magicflute-14-aria-lys/MF14-Arie.ly
[pirate]: https://github.com/cellist/Lilypond-Sheet-Music/tree/HEAD/Vlc%2C%20Vlc%2C%20Vlc/Badelt%2C%20Klaus/He%27s%20a%20Pirate
[pirate2]: https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/HEAD/wikifonia-dataset/original-abc/KlausBadeltHesaPirate.abc
[pink]: https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/HEAD/wikifonia-dataset/original-abc/HenryManciniThethemefromPinkPanther.abc
[pink2]: https://github.com/3AM-Studios/Practice_Pad/blob/HEAD/assets/songs/the-pink-panther.musicxml
[axel]: https://github.com/PeterLemon/SNES/blob/HEAD/SPC700/Axel-F/Axel-F_spc.asm
[axel2]: https://github.com/Luke100000/ImmersiveMelodies/blob/HEAD/melodies/Axel%20F.abc
[pop]: https://github.com/avalkon/music/blob/HEAD/songs/Condensed%20Music/5%20Parts/Popcorn.abc
[universal]: https://github.com/Greonyral/lotro-songs/blob/HEAD/vratik/SoloUniversalStudios.abc
