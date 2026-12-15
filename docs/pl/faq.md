# Często zadawane pytania

**Pytanie:** Podczas importu pojawia się komunikat: „Plik nie jest pakietem IDML (plik ZIP jest nieczytelny)”.

Odpowiedź: Wybrany plik nie jest plikiem IDML, często jest to plik `.indd`. Otwórz
grafikę w programie InDesign i wyeksportuj ją poprzez **Plik →
Eksportuj** w formacie **InDesign Markup (IDML)**.

**Pytanie:** Przy obrazku pojawia się komunikat „Eksportuj w programie Illustrator jako PNG/SVG lub zapisz z zachowaniem zgodności z PDF”.

Odpowiedź: Funkcja importu konwertuje pliki `.ai` w przeglądarce na format PNG. Jest to możliwe tylko wtedy,
gdy plik został zapisany z zachowaniem zgodności z PDF (w programie Illustrator
**Plik → Zapisz jako**, opcja **Utwórz plik zgodny z PDF**; jest
to ustawienie domyślne). Należy ponownie zapisać plik w ten sposób lub wyeksportować go jako
SVG lub PNG, a następnie wybrać ten plik za pomocą opcji **Wybierz plik**.

**Pytanie:** Czy mogę wybrać plik `.ai` z biblioteki?

Odpowiedź: Tak. W sekcji „Wszystkie formaty” pasek biblioteki wyświetla wszystkie pliki multimedialne.
W opcjach **Z biblioteki**, **Wstaw obraz** i **Obrazy bez pliku** można
wybierać obrazy, a także pliki `.ai` i PDF lub przeciągać je na listę.
Wybrany plik `.ai` jest pobierany z biblioteki, konwertowany do formatu PNG („trwa
konwersja…”), przesyłany jako nowy obraz i wstawiany; sam plik `.ai`
pozostaje niezmieniony. Inne pliki (np. `.docx` lub filmy) są zaznaczone na jasno
(„Nie można tego tutaj użyć”) i są odrzucane wraz z komunikatem
.

**Pytanie:** Który plik wybiera funkcja importu, jeśli ten sam obraz występuje w kilku wersjach?

Odpowiedź: Najostrzejszy: najpierw plik o dokładnie takiej samej nazwie jak w programie InDesign
(na przykład sam plik `.ai`), następnie plik `.svg`, potem obraz pikselowy (`.png`,
`.jpg`, `.webp`), a na końcu plik `.pdf`. Jeśli najlepszego pliku nie da się przekonwertować,
import wybiera następny. Plik PNG jest generowany z szerokością dwukrotnie większą niż
ramka w programie InDesign, maksymalnie 4096 px.

**Pytanie:** Mam tylko plik IDML i eksport HTML, nie mam plików `.ai`.

Odpowiedź: To wystarczy; eksport HTML służy właśnie do tego. W folderze `<name>-web-resources/image` eksportu HTML
każdy powiązany obraz znajduje się w formacie PNG pod tą samą nazwą. Przeciągnij ten
folder wraz z plikiem IDML do narzędzia importującego.

**Pytanie:** Dlaczego eksport HTML nie wystarcza?

Odpowiedź: Eksport HTML zawiera obrazy, ale nie informuje, gdzie i w jaki sposób są one obrócone
oraz jak rozmieszczone są teksty na obszarze. Te informacje znajdują się wyłącznie w
pliku IDML. Dlatego pozostaje on źródłem; eksport HTML dostarcza jedynie
obrazy.

**Pytanie:** W oknie importu widnieje komunikat „Nieprzypisane: plik.png”.

Odpowiedź: Nazwa pliku nie odpowiada żadnemu obrazowi z programu InDesign; plik nie został
przesłany. Należy nazwać go tak samo jak obraz w programie InDesign (rozszerzenie jest
nie ma znaczenia) lub wybierz go przy odpowiednim obrazku za pomocą opcji **Wybierz plik**.

**Pytanie:** W nagłówku okna widnieje komunikat „1 obrazek bez pliku”.

Odpowiedź: Obrazek nie ma jeszcze pliku z biblioteki i pozostaje
pusty na stronie. Wybierz plik po prawej stronie w sekcji **Obrazy bez pliku** za pomocą
opcji **Wybierz plik**. Nadal możesz zatwierdzić zmiany.

**Pytanie:** Nad obszarem widnieje komunikat „Wstawione obrazy bez pliku z biblioteki zostały usunięte”.

Odpowiedź: Obrazy ze schowka lub z pulpitu nie trafiają do
biblioteki multimediów i mogą nie pojawić się na stronie. Prześlij
obraz do biblioteki multimediów i wstaw go za pomocą opcji **Wstaw obraz**.

**Pytanie:** W edytorze czcionka wygląda inaczej niż na stronie.

Odpowiedź: Edytor wyświetla tekst czcionką Helvetica, a strona czcionką MAN Europe
Condensed. Z tego powodu wiersze mogą być łamane w innych miejscach. Sprawdź
efekt w widoku **Komputer stacjonarny** lub **Urządzenie mobilne** w górnej części okna.

**Pytanie:** Po przetłumaczeniu tekst jest mniejszy lub wystaje poza ramkę.

Odpowiedź: Tłumaczenie jest dłuższe niż ramka. W takim przypadku widget zmniejsza
rozmiar czcionki do 75%; to, co nadal wystaje, pozostaje widoczne,
zamiast zostać ucięte. Powiększ ramkę tekstową w programie InDesign
lub w edytorze i pozostaw marginesy (zobacz [Ustawienia domyślne dla
infografik](vorgaben.md)).

**Pytanie:** Usunąłem element w widoku mobilnym, ale w widoku na komputerze stacjonarnym nadal tam jest.

Odpowiedź: Tak ma być. Usunięcie na urządzeniach mobilnych oznacza „ukrycie na urządzeniach mobilnych”.
W prawej części, pod opcją **Ukryte na urządzeniach mobilnych**, można przywrócić element,
wybierając **Pokaż ponownie**. Jeśli usuniesz go w zakładce **Komputer stacjonarny**,
zniknie on wszędzie.

**Pytanie:** Po edycji słowo nie jest już pogrubione ani kolorowe.

Odpowiedź: Wiersz, który edytujesz na obszarze roboczym, przejmuje format, kolor
i pogrubienie pierwszego słowa; zmiany w środku wiersza zostają przy tym
utracone. Niezmienione wiersze zachowują swoje formatowanie. Dlatego w miarę możliwości należy edytować
wiersze z mieszanym formatowaniem w programie InDesign, a następnie
zaimportować je ponownie.

**Pytanie:** Na telefonie komórkowym zamiast grafiki pojawia się komunikat „Wyświetl infografikę”.

Odpowiedź: Grafika byłaby zbyt mała, by można ją było odczytać, a w sekcji **Gdy grafika staje się zbyt
wąska** znajduje się link. Utwórz własny układ mobilny
lub przełącz na opcję **Skalowanie**.

**Pytanie:** Dlaczego brakuje krycia, rysunku odręcznego lub innych czcionek?

Odpowiedź: Strona rysuje tylko to, co może zapisać grafika. Nie są
obsługiwane: krycie, wzory wypełnienia, styl rysunku odręcznego, inne
czcionki, linki, przycinanie obrazów, zaokrąglone rogi linii, rombów i
obrazów, zakrzywione strzałki oraz kształty przerywane. Dlatego
[pasek narzędzi](toolbar.md) ich nie udostępnia. Jeśli pojawią się one
w inny sposób na obszarze rysowania, na przykład poprzez menu kontekstowe, edytor
natychmiast je resetuje. Każda końcówka strzałki zamienia się w wypełniony trójkąt, a linie kropkowane
stają się liniami przerywanymi. Nadal można dowolnie wybierać kolory, grubość linii,
linie przerywane i strzałki, zaokrąglone rogi prostokątów, strzałki prostokątne,
grupy oraz blokadę.

**Pytanie:** Nie można kliknąć na dany element.

Odpowiedź: Jest on zablokowany. Kliknij w puste miejsce obszaru rysowania,
aby nic nie było zaznaczone, a następnie w grupie **Wstaw** kliknij **Odblokuj
wszystkie**. Odblokowane elementy zostaną wówczas zaznaczone; elementy, które
mają pozostać zablokowane, należy ponownie zablokować za pomocą opcji **Zablokuj**. Obszar rysowania i
obraz tła pozostają zawsze zablokowane.

**Pytanie:** Jak wymienić ikonę?

Odpowiedź: Zaznacz ikonę i kliknij w grupie **Wstaw** opcję
**Zastąp ikonę**. Wybierz inną ikonę i kliknij
**Zastąp**. Kolor, położenie, wysokość, grupa i blokada pozostają bez zmian. Jeśli ikona znajduje się w
grupie, na przykład w **kafelku ikony**, należy ją najpierw zaznaczyć
podwójnym kliknięciem.

**Pytanie:** Nie mogę włączyć grotu strzałki na mojej linii.

Odpowiedź: Końcówki strzałek są dostępne tylko dla strzałek. Usuń linię i
narysuj ją ponownie za pomocą narzędzia **Strzałka** (A) lub połącz dwa kształty za pomocą
**Połącz**.

**Pytanie:** Podczas dodawania opisu do kształtu brakuje wyrównania.

Odpowiedź: Napisy w kształtach są zawsze wyśrodkowane na stronie. Opcja
wyrównania jest dostępna tylko dla tekstu swobodnego. Jeśli potrzebujesz tekstu wyrównanego do lewej lub
do góry w kształcie, umieść nad nim tekst swobodny i
zgrupuj oba elementy.

**Pytanie:** Opcja „Połącz” lub „Ta sama szerokość” jest zablokowana.

Odpowiedź: Opcja **Połącz** wymaga dokładnie dwóch wybranych kształtów (prostokąt,
elipsa, romb, tekst dowolny, obraz lub ikona); linie, strzałki i elementy zablokowane
nie są brane pod uwagę. Opcje **Równa szerokość** i **Równa wysokość** wymagają co najmniej
dwóch pojedynczych kształtów, obrazów lub tekstów; grupy, linie i strzałki nie są
brane pod uwagę.

**Pytanie:** Skrót Ctrl+Z nie cofa wstawionej ikony ani elementu.

Odpowiedź: Ikony, elementy i obrazy edytor wstawia bezpośrednio do grafiki,
a nie jako elementy rysunkowe obszaru; w ten sam sposób zastępuje ikony. Dotyczy to również **formatu tekstu**,
**pogrubienie** oraz **wyrównanie w pionie**. Takie operacje należy cofać za pomocą
**Cofnij** w górnej części okna.

**Pytanie:** Ramka tekstowa z programu InDesign wydaje się niższa na obszarze niż na stronie.

Odpowiedź: Po otwarciu obszar wyświetla tekst swobodny tylko na wysokości
jego wierszy. Wysokość ramki pozostaje jednak zapisana, a
strona wyrównuje tekst w niej (**wyrównanie pionowe**). Ramka
zostaje zachowana również podczas przesuwania, obracania, powielania oraz przy opcji **Ta sama szerokość**
; tekst jest wtedy jedynie ponownie łamany. Opcja **Ta sama wysokość** sprawia, że tekst
ma taką samą wysokość jak najwyższy wybrany element.

**Pytanie:** W zakładce „Urządzenia mobilne” pasek narzędzi jest zablokowany.

Odpowiedź: Nie ma jeszcze osobnego układu dla urządzeń mobilnych; zakładka wyświetla
zmniejszoną wersję grafiki z wersji na komputery stacjonarne. Kliknij **Utwórz własną wersję mobilną**.
</name>