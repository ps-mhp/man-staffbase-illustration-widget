# Ustawienia

W oknie dialogowym konfiguracji widżetu znajduje się tylko jeden przycisk: **Edytuj
ilustrację**. Otwiera on okno pełnoekranowe **Edytuj ilustrację**, w
którym dokonuje się wszystkich zmian. Okno to otwiera się automatycznie po uruchomieniu
ustawień. Przycisk **Zastosuj** zapisuje wszystkie zmiany w
polu `illustration`.

## Struktura okna

| Obszar | Zawartość |
| --- | --- |
| Nagłówek | Nazwa widżetu, status („1 element zmieniony · 1 obraz bez pliku”), Cofnij/Powtórz, przełącznik **Edytor · Komputer stacjonarny · Tablet · Urządzenie mobilne** do podglądu, Pomoc, **Anuluj** i **Zastosuj**. |
| Środek | Zakładki **Komputer stacjonarny** i **Urządzenie mobilne**, obok **Importuj z programu InDesign (.idml)**; poniżej pasek narzędzi (zobacz [Pasek narzędzi](toolbar.md)) oraz obszar rysowania. |
| Po prawej | **Ustawienia** wybranego układu i całej grafiki. |

**Cofnij** i **Powtórz** w nagłówku cofają całe kroki edycji,
w tym zmienione ustawienia; Ctrl+Z na obszarze roboczym cofa tylko
kroki rysowania. Wstawione lub zastąpione ikony, elementy i obrazy, a także
**format tekstu**, **pogrubienie** i **wyrównanie w pionie** z paska narzędzi
można cofnąć wyłącznie za pomocą opcji **Cofnij** w nagłówku. Oznaczenia w kształtach otrzymują przy każdej
aktualizacji obszaru stały identyfikator; starsze kroki Ctrl+Z dotyczące
tych oznaczeń nie działają już później.

## Ustawienia po prawej stronie

| Ustawienie | Sekcja | Opis |
| --- | --- | --- |
| Szerokość (px), Wysokość (px) | Obszar rysowania – komputer stacjonarny / urządzenie mobilne | Rozmiar obszaru wybranego układu. Grafika jest zawsze skalowana na stronie do dostępnej szerokości; liczby określają proporcje strony oraz to, jak duża wydaje się czcionka w stosunku do całości. Nowe obszary mają wymiary 1000 × 600 px. |
| Kolor tła | Obszar rysowania | Kolor wyświetlany za wszystkimi elementami, zależny od układu. Wybór opcji **Brak** sprawia, że obszar staje się przezroczysty. |
| Obraz tła | Obszar roboczy | Obraz z biblioteki multimediów, który wypełnia obszar, w zależności od układu. Wybierany za pomocą opcji **Wybierz obraz tła** (a następnie **Zmień obraz tła**), usuwany za pomocą opcji **Usuń obraz tła**. |
| Ukryte na urządzeniach mobilnych | tylko w zakładce „Mobilne” | Elementy, które pojawiają się tylko na komputerze stacjonarnym, każdy z opcją **Pokaż ponownie**. W razie potrzeby należy potwierdzić komunikat „Przenieść 2 nowe elementy z komputera stacjonarnego?” opcją **Przenieś**. |
| Obrazy bez pliku | pojawiają się w razie potrzeby | Obrazy, które nie mają jeszcze pliku z biblioteki multimediów, np. po imporcie, z opcją **Wybierz plik** dla każdego z nich. Na stronie pozostają puste. |
| Formaty tekstu | Formaty tekstu | Rozmiar czcionki w pikselach dla każdego formatu akapitu (pole „‹Format›: Rozmiar czcionki (px)”), dla wszystkich tekstów w tym formacie. |
| Gdy grafika staje się zbyt wąska | Wyświetlanie | `Skaluj` (ustawienie domyślne): grafika jest dalej zmniejszana. `Link „Pokaż infografikę”`: zamiast grafiki pojawia się kafelek, który otwiera ją w trybie pełnoekranowym. |
| Układ mobilny poniżej (px) | Wyświetlanie | Od jakiej szerokości widżetu ma obowiązywać układ mobilny. Domyślnie 600. Bez układu mobilnego opcja ta nie ma wpływu. |
| Tekst alternatywny | Wyświetlanie | Opisuje grafikę dla czytników ekranu. Teksty zawarte w grafice pozostają dodatkowo czytelne jako tekst. |

## Co jest tłumaczone

Automatyczne tłumaczenie obejmuje wszystkie teksty zawarte w grafice,
tekst alternatywny oraz opisy obrazów. Położenie, rozmiar i kolory
pozostają bez zmian; przetłumaczony, dłuższy tekst jest
przełamany. Jeśli nie mieści się, strona zmniejsza czcionkę do 75%;
to, co nadal wystaje, pozostaje widoczne (zobacz [Wytyczne dotyczące
infografik](vorgaben.md)).
