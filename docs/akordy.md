# Akordy kontrolne

W bibliotece przełącznik gitary jest dostępny dla czterech utworów świątecznych. Włącza symbole nad nutami na ekranie i wydruku oraz krótkie brzmienie gitary akustycznej (GM 25) przy zmianie harmonii. Kliknięcie nuty z symbolem pozwala sprawdzić współbrzmienie. Pozostałe nuty grają samodzielnie. Ustawienie zostaje w przeglądarce.

## Źródła

Każdy utwór korzysta z jednego opracowania. Linki wskazują konkretne wersje plików. Symbole przeniesiono do C-dur, zachowując tryb i składniki akordów. Numery taktów w poniższych uwagach uwzględniają przedtakt, tak jak w aplikacji.

| Utwór | Źródło | Tonacja źródła | Liczba symboli w nutach |
|---|---|---|---:|
| Adeste fideles | [Musikpiraten, Herbei, o ihr Gläub’gen, głos z akordami][adeste] | A-dur | 45 |
| Kling, Glöckchen, klingelingeling | [Musikpiraten, Kling, Glöckchen, klingelingeling][kling] | F-dur | 14 |
| In der Weihnachtsbäckerei | [wudwor, Akkordy, akordy nad tekstem][back] | G-dur | 28 |
| Jingle Bells | [John Chambers, Jingle Bells, zapis ABC][jingle] | G-dur | 21 |

### Adeste fideles

W głosie `Akkorde` początkowe `s4` zostawia przedtakt bez gitary. Długości akordów przechodzą przez kreski taktowe. Na przykład C z czwartej miary taktu 5 trwa przez pierwsze dwie miary taktu 6. W takcie 15 C trwa przez cały takt i pierwszą miarę taktu 16. Zachowano też ćwierćnutowe zmiany zapisane w opracowaniu.

### Kling, Glöckchen, klingelingeling

W takcie 11 na trzecią miarę wchodzi D-dur pod G w melodii. G rozwiązuje się na Fis bez ponownego uderzenia gitary. W takcie 12 na trzecią miarę wchodzi G7. Wydanie wypisuje na końcu ponownie takty 1–4. Aplikacja zachowuje 12 taktów z dokumentu i zaznacza ten sam powrót przez „D.C. al Fine”. Przy odtwarzaniu całości refren wraca raz i kończy się na C-dur. Ćwiczenie wybranego fragmentu pozostaje w jego granicach.

### In der Weihnachtsbäckerei

Zapis w zbiorze Akkordy podaje akordy nad sylabami. Nie ma w nim pięciolinii ani podziału na takty. Miejsca zmian przypisano do odpowiadających sylabom nut z dokumentu. Dotyczy to m.in. wejścia G na przedtakcie, dwóch zmian w takcie 9 (Dm i G) i F na trzeciej mierze taktu 11. W zwrotkach powrót do C wypada na początku taktów 20 i 28.

### Jingle Bells

Każdemu taktowi 2/4 w ABC odpowiada takt 4/4 w aplikacji. W dokumencie najpierw występuje refren z wypisanymi obiema woltami, potem zwrotka. W takcie 6 C wchodzi już pod F, które schodzi na E. Podobnie w takcie 7 D7 wchodzi pod E przed zejściem na D. Zakończenia refrenu różnią się w taktach 7–8 i 15–16. Na granicy refrenu i zwrotki pozostaje C, więc gitara nie uderza ponownie.

## Kontrola zmian

Pole `chord` należy do zdarzenia w `measures[].notes[]` i używa pisowni międzynarodowej. W polskim i niemieckim nazewnictwie B i Bb wyświetlają się jako H i B. Po transpozycji symbol i dźwięk zmieniają się razem.

Przed dodaniem kolejnego utworu należy wskazać wydanie z gotowymi akordami, porównać przebieg melodii, przedtakt, opóźnienia i powroty, a następnie zapisać wzór zmian w [testach muzycznych](../tests/music.test.ts). Testy porównują miary i symbole w tonacjach źródłowych. [Testy przeglądarkowe](../tests/app.spec.ts) sprawdzają włącznik, odtwarzanie i położenie podpisów. Porównanie z zapisem nie zastępuje niezależnej kontroli słuchowej.

[adeste]: https://github.com/Musikpiraten/public-domain-season-songs/blob/52f1e8ffcfab07df30247ca5de970ddb0ec00404/herbei_o_ihr_glaeub_gen_adeste_fideles-einstimmig.ly#L12-L26
[kling]: https://github.com/Musikpiraten/public-domain-season-songs/blob/7d9820d99327ea7508d21d13a6c619657173a170/kling_gloeckchen_klingelingeling.ly#L13-L26
[back]: https://github.com/wudwor/akkordy/blob/f8cd95ffb0254f310cb2284f266377df863d198b/nemske/in-der-weihnachtsbaeckerei.md#L4-L35
[jingle]: https://github.com/avnerdorman/abc-solfege-tool/blob/8a9825d28832ce8eb7012bdba16a8193aae0e93a/songs/Jingle_Bells_G.abc#L1-L9
