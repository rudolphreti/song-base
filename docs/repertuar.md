# Raport importu

Źródłem jest przesłany DOCX „Melodie na dzwonki”. Odczytano document.xml, relacje do multimediów i metadane docPr w kolejności wystąpień. Numery w tabeli dotyczą kolejnych obrazów, bez sortowania nazw plików. Zapis ABC porównano wizualnie z pięcioliniami. To kontrola własna, bez niezależnej korekty muzyka. Wersje ręczne mają status roboczy. Sprawdzenie struktury danych i renderowania nie zastępuje korekty słuchowej.

| Nr | Utwór | Obrazy | Transkrypcja | Weryfikacja | Dystrybucja |
|---|---|---|---|---|---|
| 1 | Ode an die Freude | 1–4 | ABC | porównano | bazowa |
| 2 | Bruder Jakob | 5–8 | ABC | porównano | bazowa |
| 3 | O du lieber Augustin | 9–10 | ABC | porównano | bazowa |
| 4 | Alle meine Entchen | 11–15 | ABC | porównano | bazowa |
| 5 | Zum Geburtstag | 16–19 | ABC | porównano | bazowa |
| 6 | Hallo du! | 20–25 | ręczna | do korekty | bazowa |
| 7 | Adeste fideles | 26–30 | ABC | porównano | bazowa |
| 8 | Kling, Glöckchen, klingelingeling | 31–33 | ABC | porównano | bazowa |
| 9 | In der Weihnachtsbäckerei | 34–41 | ABC | porównano | bazowa |
| 10 | Jingle Bells | 42–49 | ABC | porównano | bazowa |
| 11 | An der schönen blauen Donau | 50–57 | ręczna | do korekty | bazowa |
| 12 | Eine kleine Nachtmusik – I. Allegro | 58–92 | ręczna | do korekty | bazowa |
| 13 | Der Hölle Rache | 93–109 | ręczna | do korekty | bazowa |
| 14 | He’s a Pirate | 110–125 | ręczna | do korekty | bazowa |
| 15 | The Pink Panther | 126–130 | ręczna | do korekty | bazowa |
| 16 | Axel F | 131–134 | ręczna | porównano | bazowa |
| 17 | Popcorn | 135–138 | ręczna | porównano | bazowa |
| 18 | Oxo la Terre | 139–142 | ręczna | do korekty | bazowa |
| 19 | Universal Theme | 143–145 | ręczna | do korekty | bazowa |

Wszystkie 19 transkrypcji jest wbudowanych w aplikację. Dokument źródłowy i obrazy pozostają poza repozytorium. Flaga publish steruje pakowaniem. Nie potwierdza praw do utworu ani jego opracowania.

## Miejsca do kontroli

- Tempa bez oznaczeń w źródle są propozycjami do nauki. Oxo la Terre zachowuje 115 BPM.
- Jingle Bells ma dwie części. Powroty do refrenu wykonuje się wyborem części lub pętli.
- Hallo du! ma uproszczone dźwięki perkusyjne. Nie rozróżniamy klaśnięcia i uderzenia w uda. Oznaczenie Fine wymaga ręcznego zakończenia.
- W Eine kleine Nachtmusik i Der Hölle Rache sprawdzić szczególnie szybkie grupy, znaki przygodne i oktawy. W He’s a Pirate obraz 115 kończy się niepełnym taktem. Nie uzupełniano go domyślną pauzą.
- W Popcorn poprawiono cztery wystąpienia motywu A4–E4–C4–E4–A3 i połączono takty przecięte na granicach obrazów. Po przedtakcie jest 16 pełnych taktów 4/4.
- W The Pink Panther granice niektórych obrazów dzielą takt. W danych zachowano krótkie fragmenty, co wpływa na numerację i akcenty.

## Kontrola składu

Przejrzano 145 obrazów i porównano dane 19 melodii z ABC oraz transkrypcjami ręcznymi. Po korekcie baza zawiera 581 taktów i fragmentów oraz 2683 zdarzenia, łącznie z pauzami. Zgodność z transkrypcją roboczą nie przesądza o jej poprawności muzycznej. Pozostają wskazane powyżej niejednoznaczne fragmenty i ograniczenia wykonawcze.

W „Odzie do radości” takt 12 kończy się półnutą G3 po C4 i D4. W [wersji w D-dur](https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/ac7b0d572c0a7d557dbb71413ca1e0cf064d4a16/wikifonia-dataset/original-abc/LudwigvanBeethovenHenryvanDykeJoyfulJoyfulWeAdoreThee.abc) odpowiada temu D4, E4, A3. W „O du lieber Augustin” po D4 dwukrotnie słychać G3 w taktach 4 i 8, zgodnie z [opracowaniem Theodora Steingräbera](https://github.com/arbitrary-dev/piano-sheets/blob/c6b29b9b1d87f764dee29eb90216c3fe828bc81b/src/lieber-augustin.ly). Numeracja w aplikacji uwzględnia pierwszy takt z pauzą.

W „Alle meine Entchen” dwa odcinki z obrazów 12 i 13 są wypisane w całości. Pierwszy wiersz obejmuje początek melodii i oba powtórzenia „schwimmen auf dem See”, a drugi ostatnie cztery takty. Na węższych ekranach aplikacja zachowuje pary taktów, gdy mieszczą się obok siebie.

W „Zum Geburtstag” (takty 1, 4, 7) i „In der Weihnachtsbäckerei” (19, 27, 28) pary pauz ćwierćnutowych zastąpiono pauzą półnutową. Czasy wejścia następnych dźwięków pozostały bez zmian.

W „Kling, Glöckchen” po dwunastu taktach z dokumentu wypisano ponownie pierwsze cztery takty zgodnie z [wydaniem z akordami](akordy.md). Partytura i odtwarzanie obejmują 16 taktów.

W „Axel F” zachowano dwa czterotaktowe motywy, każdy grany dwukrotnie. Zapis w f-moll mieści się w zakresie C4–F5. Wysokości i momenty uderzeń porównano z [partią melodyczną MusicXML](https://github.com/concertoi2010/ConcertoiWebsite/blob/3de4455bd5ada6d6a170c4fa35b56c14f7daa826/MusicXML/axelfmidi.musicxml) (takty 1–3 i 41–44). Z [zapisu tematu w fis-moll](https://github.com/kalz2q/gakufu/blob/95b336263d0b2f61d0f62ed197202d37bd275c5d/axelforig.ly) pochodzą krótkie wejścia z pauzą ósemkową, wiązania szesnastek przez trzecią miarę i zakończenie frazy z pauzami. W drugiej części porównano oba głosy z [partiami 08 i 09 Petera Lemona](https://github.com/PeterLemon/SNES/blob/2461b4ad1e4ee61b0f37e6ad658a6944a2260bd1/SPC700/Axel-F/Axel-F_spc.asm). Rytm górnego głosu, w tym trzy uderzenia C5 na początku motywu, odpowiada zapisowi MusicXML. Dolny głos brzmi równocześnie z górnym. To szkolny wyciąg z wybranych fragmentów utworu.

W Adeste fideles obrazy 26–30 zawierają ćwierćnutowy przedtakt C, pięć wierszy po cztery takty i końcową półnutę C z kropką. Zachowano wysokości, rytm i granice fraz. Wyrównano kreski taktowe i oddzielono podpisy od dolnych linii dodanych. Testy sprawdzają układ na ekranie i w druku.
