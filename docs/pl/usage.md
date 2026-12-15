# Krok po kroku

Zanim utworzysz lub narysujesz grafikę w programie InDesign: zapoznaj się z
[wytycznymi dotyczącymi infografik](vorgaben.md). Ramki tekstowe wymagają
miejsca na tłumaczenia.

## Przenoszenie grafiki z programu InDesign

1. Wyeksportuj grafikę z programu InDesign, wybierając opcję **Plik → Eksportuj** w
   formacie **InDesign Markup (IDML)**. Powiązane pliki graficzne (`.ai`,
   `.svg`, `.png`) zazwyczaj znajdują się już w sąsiednim folderze (**Plik → Pakuj**).
   Tylko w przypadku braku plików `.ai`: należy dodatkowo wyeksportować za pomocą
   opcji **Plik → Eksportuj** jako **HTML**; folder
   `<name>-web-resources/image` będzie wtedy zawierał każdy powiązany obraz w formacie PNG,
   nazwany tak samo jak w programie InDesign (na przykład `eMob_Zellchemie_Laden.png` odpowiada
   plikowi `eMob_Zellchemie_Laden.ai`).
2. Umieść widżet **Ilustracja** na stronie i otwórz jego
   ustawienia. Okno **Edytuj ilustrację** otworzy się
   automatycznie; w przeciwnym razie kliknij **Edytuj ilustrację**.
3. Kliknij **Importuj z programu InDesign (.idml)**. Przeciągnij
   cały folder zawierający plik IDML oraz grafiki (`.ai`, `.svg`, `.png`)
   do obszaru roboczego lub kliknij **Wybierz folder** lub **Wybierz pliki
  **. Import rozpoznaje grafiki na podstawie nazw plików, automatycznie konwertuje
  pliki `.ai` do formatu PNG, przesyła je do biblioteki multimediów i
  przypisuje je do odpowiednich elementów. Inne pliki w folderze (np. `.html` lub plik PDF
   strony) są ignorowane.
4. Jeśli widnieje komunikat „Znaleziono 2 obrazy”, wszystko jest na swoim miejscu. Jeśli brakuje obrazu, informacja o tym
   pojawi się poniżej: wybierz go za pomocą opcji **Wybierz plik** z komputera lub **Z
   biblioteki** – obie opcje obsługują również pliki `.ai` i PDF oraz konwertują je do formatu
   PNG. Jeśli plik `.ai` nie nadaje się do konwersji, funkcja importu wybierze
   plik o tej samej nazwie w formacie `.svg` lub `.png` z tego samego zestawu. Obrazy bez pliku
   można przypisać również później.
5. Jeśli występuje kilka wypełnionych obszarów, w sekcji **Obszar rysowania** wybierz ten, który
   tworzy ramkę grafiki. Domyślnie wybrany jest największy.
6. W sekcji **Rozmiary czcionek dla sieci** (rozwijaj) można zmienić rozmiary dla poszczególnych
   formatów akapitów. `Infografik_Text` ma domyślnie 14 px, a `Infografik_Head`
   28 px; wszystkie pozostałe mają rozmiary zgodne z rozmiarem drukarskim.
7. Kliknij **Importuj**, gdy tylko zakończy się przesyłanie wszystkich plików. Jeśli import zastępuje istniejącą
   grafikę, potwierdź wybór opcją **Zastąp**.
8. Zapoznaj się z informacjami dotyczącymi importu (np. „1 wielokąt został uproszczony do prostokąta
  .”) i w razie potrzeby popraw grafikę na obszarze.
9. W polu **Tekst alternatywny** po prawej stronie wpisz, co przedstawia grafika.
10. Kliknij **Zastosuj** i zapisz stronę.

## Samodzielne rysowanie grafiki

Wszystkie przyciski na pasku nad obszarem roboczym opisano na stronie
[Pasek narzędzi](toolbar.md).

1. Otwórz okno **Edytuj ilustrację** tak jak powyżej i kliknij
   **Pusty obszar roboczy**.
2. Po prawej stronie, w sekcji **Obszar rysowania na pulpicie**, ustaw **szerokość (px)** i
   **wysokość (px)** oraz wybierz **kolor tła** lub, za pomocą opcji
   **Wybierz obraz tła**, obraz tła.
3. **Kształty:** W grupie **Narzędzia** wybierz **Prostokąt** (R),
   **Elipsę** (O), **Romb** (D) lub **Linię** (L) i przeciągnij kształt
   na obszarze roboczym. Następnie ponownie aktywuje się **zaznaczenie**. Aby utworzyć kilka
   kształtów po kolei, włącz opcję **Zachowaj narzędzie**.
4. **Kolor i linia:** Wybierz element i dostosuj go w
   grupie **Styl**: **Linia i tekst**, **Wypełnienie**, **Grubość linii**,
   **Rodzaj linii** i **Narożniki**. Kolory MAN znajdują się u góry, każdy inny
   kolor można dowolnie wybrać. Bez zaznaczenia ustawienie dotyczy
   następnego elementu.
5. **Tekst:** Wybierz **Tekst** (T), kliknij na obszarze i
   wpisz tekst. Aby opisać kształt, kliknij go dwukrotnie.
   **Format tekstu**, **pogrubienie** i wyrównanie ustawia się w sekcji **Styl**
   .
6. **Łączniki:** Wybierz kształt, następnie przytrzymaj klawisz Shift i kliknij drugi,
   a następnie kliknij **Połącz**. Strzałka biegnie od pierwszego do
   drugiego kształtu i podąża za nimi, gdy przesuwasz którykolwiek z nich. W
   sekcji **Styl** w opcji **Łącznik** należy ustawić opcję **Prostopadły**. Również
   strzałka, którą przeciągasz między kształtami za pomocą opcji **Strzałka** (A), dokuje się do nich.
7. **Ikony:** W grupie **Wstaw** kliknij **Wstaw ikonę**,
   znajdź ikonę i wstaw ją, klikając dwukrotnie lub wybierając opcję **Wstaw**
  . Kolor można zmienić w opcji **Linia i tekst**. Jeśli ikona jest zaznaczona,
   można ją wymienić za pomocą opcji **Zastąp ikonę**.
8. **Elementy:** W sekcji **Elementy** można wstawiać gotowe szablony, takie jak
   **wskaźnik**, **sekwencję kroków** lub **oś czasu**. Zastąp
   teksty zastępcze: dwukrotne kliknięcie zaznacza fragment, kolejne
   dwukrotne kliknięcie na tekście pozwala go edytować.
9. **Obrazy:** Kliknij **Wstaw obraz** i wybierz obraz
   z biblioteki multimediów lub przeciągnij go z biblioteki na obszar roboczy. Obraz
   zostanie wówczas zaznaczony.
10. **Układanie:** Zaznacz kilka elementów za pomocą klawisza Shift + kliknięcie lub
    ramki zaciągniętej wokół nich. W grupie **Układanie** można je wyrównać za pomocą
    opcji **Wyrównaj** lub rozmieścić równomiernie; opcja **Warstwa** pozwala
    przesuwać elementy do przodu lub do tyłu.
11. **Grupowanie:** Zaznacz powiązane elementy i kliknij
    **Grupuj** (Ctrl+G). Grupa będzie się następnie przesuwać, wyrównywać i obracać
    jako całość. Elementy, które nie powinny się przesuwać, na przykład
    ramka w tle, należy **zablokować**.
12. **Wersja mobilna:** W razie potrzeby utwórz osobny układ mobilny (patrz
    poniżej).
13. Wprowadź **tekst alternatywny**, kliknij **Zastosuj** i
    zapisz stronę.

Aby cofnąć jeden krok, użyj przycisku **Cofnij** w górnej części okna.
Kombinacja klawiszy Ctrl+Z na obszarze roboczym nie cofa wstawionych lub zastąpionych ikon,
elementów i obrazów (patrz [Pasek narzędzi](toolbar.md)).

## Tworzenie własnego układu mobilnego

1. Przejdź do zakładki **Mobilny** nad obszarem roboczym. Bez własnego
   układu wyświetla on zmniejszoną grafikę z wersji na komputery stacjonarne.
2. Kliknij **Utwórz własną wersję mobilną**. Układ mobilny
   powstaje jako kopia układu na komputery stacjonarne.
3. Zmień rozmieszczenie elementów na telefonie komórkowym, na przykład układając je jeden pod drugim, i
   dostosuj rozmiar obszaru roboczego po prawej stronie. Pasek narzędzi
   działa teraz na układ mobilny; grupy i blokada obowiązują dla każdego układu z osobna.
   Moduły **Łańcuch kroków**, **Oś czasu** i **Porównanie** umieszczają
   swoje elementy jeden pod drugim na wąskim obszarze.
4. Element, który ma zostać pominięty na telefonie komórkowym, należy usunąć na obszarze
   zakładki **Urządzenia mobilne**. Pozostaje on w układzie na komputer stacjonarny i znajduje się po prawej stronie pod
   **Ukryte na urządzeniach mobilnych**; można go tam przywrócić za pomocą opcji **Pokaż ponownie**
  .
5. Jeśli później w układzie na komputer stacjonarny pojawią się nowe elementy, sekcja
   **Ukryte na urządzeniach mobilnych** zapyta, czy mają one zostać przeniesione do układu mobilnego;
   potwierdź, klikając **Przenieś**.
6. Po prawej stronie, w sekcji **Układ mobilny poniżej (px)**, określ, od jakiej
   szerokości widżetu ma obowiązywać układ mobilny (domyślnie 600 px).

## Zmiana po utworzeniu

1. Otwórz ustawienia widżetu; w oknie wyświetli się
   zapisana grafika.
2. Zmień teksty, klikając dwukrotnie na polu. Zmieniony tekst
   obowiązuje we wszystkich układach.
3. Przesuwanie i zmiana rozmiaru działają tylko w wybranej zakładce.
4. W nagłówku okna wyświetla się informacja o tym, co uległo zmianie (np. „2 elementy
   zmienione”). **Zastosuj** zapisuje zmiany, **Anuluj** je odrzuca.

## Jeśli coś nie działa

1. Sprawdź wskazówki w sekcji importu oraz w nagłówku okna, np.
   „1 obraz bez pliku”. Takie obrazy należy przypisać po prawej stronie w sekcji **Obrazy bez
   pliku** za pomocą opcji **Wybierz plik**.
2. Jeśli plik IDML nie może zostać odczytany, wyeksportuj go ponownie w programie InDesign
   jako IDML; plik `.indd` nie będzie działał.
3. Jeśli edytor się nie ładuje, kliknij w oknie przycisk **Spróbuj ponownie**.
   Jeśli to nie pomoże, zamknij okno i otwórz
   ustawienia ponownie.
</name>