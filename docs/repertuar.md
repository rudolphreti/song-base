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
| 16 | Axel F | 131–134 | ręczna | do korekty | bazowa |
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
- W The Pink Panther granice niektórych obrazów dzielą takt. W danych zachowano krótkie fragmenty, co wpływa na numerację i akcenty. W Axel F należy zweryfikować rytm synkop i dwudźwięków.

## Kontrola składu

Przejrzano 145 obrazów i porównano dane 19 melodii z ABC oraz transkrypcjami ręcznymi. Kontrola objęła 577 taktów i fragmentów oraz 2658 zdarzeń, łącznie z pauzami. Zgodność z transkrypcją roboczą nie przesądza o jej poprawności muzycznej. Pozostają wskazane powyżej niejednoznaczne fragmenty i ograniczenia wykonawcze.

W „Alle meine Entchen” dwa identyczne odcinki z obrazów 12 i 13 zapisano jako repetycję taktów 3–4. Na wydruku i szerokim ekranie są dwie frazy po cztery takty. Odtwarzanie obejmuje dziesięć taktów.

W „Kling, Glöckchen” po dwunastu taktach z dokumentu wracają pierwsze cztery takty zgodnie z [wydaniem z akordami](akordy.md). W nutach i na wydruku powrót oznaczono jako „D.C. al Fine”.

W Adeste fideles obrazy 26–30 zawierają ćwierćnutowy przedtakt C, pięć wierszy po cztery takty i końcową półnutę C z kropką. Zachowano wysokości, rytm i granice fraz. Wyrównano kreski taktowe i oddzielono podpisy od dolnych linii dodanych. Testy sprawdzają układ na ekranie i w druku.
