# Wytyczne dotyczące infografik (InDesign i Editor)

Teksty w infografice pozostają prawdziwymi tekstami: są tłumaczone wraz ze stroną
i składane czcionką używaną na tej stronie. Aby wyglądały dobrze w każdym języku,
podczas tworzenia grafiki należy przestrzegać poniższych wytycznych.

## Ramki tekstowe

- **Zostaw marginesy.** Każda ramka tekstowa powinna być co najmniej o 30% szersza
  i wyższa niż wymaga tego tekst niemiecki. Tłumaczenia są często dłuższe
  (francuski, hiszpański, włoski – do około +30%), a niemieckie
  złożenia to długie pojedyncze słowa.
- **Nie dopasowuj ramek do tekstu.** W programie InDesign
  nie używaj opcji **Obiekt → Dopasuj → Dopasuj ramkę do zawartości**. Korzystaj z
  **automatycznego dopasowania rozmiaru** (opcje ramki tekstowej) tylko w
  kierunku wzrostu, na przykład „tylko wysokość” ze stałą górną krawędzią.
- **Nie stosuj ręcznych podziałów wierszy w tekście ciągłym.** Przełamanie za pomocą
  klawiszy Shift+Enter pasuje tylko do wersji niemieckiej i w każdym
  tłumaczeniu znajduje się w niewłaściwym miejscu. Należy pozwolić, aby tekst
  przełamywał się w ramce; nowe akapity (klawisz Enter) są dopuszczalne.
- **Zachowaj odstępy.** Nie umieszczaj opisów zbyt blisko innych
  elementów ani krawędzi grafiki. Dłuższy tekst potrzebuje miejsca na
  rozszerzenie się: tekst wyrównany do góry rozszerza się w dół, wyrównany do dołu
  – w górę, a wyrównany do środka – w obu kierunkach.

## Tekst przeznaczony do tłumaczenia

- **Tekst musi pozostać tekstem.** Nie przekształcaj tekstu w ścieżki i nie umieszczaj
  go w obrazach (np. w pliku `.ai`). Taki tekst nie zostanie
  przetłumaczony i nie zostanie znaleziony.
- **Rozmiar czcionki.** Na stronie obowiązuje rozmiar internetowy dla każdego formatu akapitu
  (`Infografik_Text` ma domyślnie 14 px, `Infografik_Head` – 28 px).
  Nie należy planować tekstu o rozmiarze mniejszym niż 14 px w rozmiarze internetowym. Jeśli grafika na
  wąskich ekranach stanie się tak mała, że najmniejszy rozmiar czcionki spadnie poniżej 11 px,
  zastosowane zostanie ustawienie **Gdy grafika stanie się zbyt wąska**.
- **Czcionka.** Na stronie wszystkie teksty są wyświetlane czcionką MAN Europe Condensed
  (normalną i pogrubioną), w edytorze – czcionką Helvetica. Inne czcionki z programu InDesign
  zostaną zastąpione; ich odstępy mogą się różnić. Również z tego powodu każda
  ramka wymaga marginesu buforowego.

## Rysowanie w edytorze

- **Formaty tekstu.** Należy używać `Infografik_Text` i `Infografik_Head`. Każdy
  moduł tworzy je, jeśli ich brakuje (odpowiednio 14 px i 28 px pogrubione).
- **Odstępy również w edytorze.** Tekst wpisywany jednym kliknięciem ma
  dokładnie taką samą szerokość jak tekst niemiecki. Następnie należy go rozszerzyć, przeciągając po stronie
 ; wtedy zostanie on przełamany w ramce i będzie miał miejsce na tłumaczenia.
  Znaczniki miejsca w modułach są krótkie; podczas zastępowania należy pozostawić marginesy.
- **Kolory.** Kolory MAN znajdują się w palecie kolorów grupy **Styl**
  u góry.

## Obrazy

- Zapisuj pliki `.ai` z opcją zgodności z PDF (Illustrator:
  **Plik → Zapisz jako**, opcja **Utwórz plik zgodny z PDF**)
  lub dostarczaj obrazy w formacie PNG lub SVG.
- Nie zmieniaj nazw plików skrótów. Import przypisuje
  obrazy na podstawie nazw plików.

## Dostarczenie

- Jeden plik IDML na każdą grafikę.
- Prosimy o dostarczenie folderu zawierającego plik IDML oraz wszystkie powiązane obrazy,
  najprościej poprzez opcję **Plik → Pakuj** w programie InDesign.
- Kolory: zalecamy stosowanie kolorów MAN (antracyt, czerwony, żółty,
  zielony, niebieski, srebrny, biały, czarny). Możliwe jest również użycie innych kolorów.

## Urządzenia mobilne

- Przy szerokości widżetu poniżej 600 px (regulowanej) strona wyświetla
  układ mobilny, w przeciwnym razie zmniejszoną grafikę z wersji na komputery stacjonarne. W przypadku szerokich
  grafik z małą czcionką należy utworzyć osobny układ mobilny (patrz
  [Krok po kroku](usage.md)).
- W układzie mobilnym obowiązuje ta sama zasada: ramki tekstowe z marginesem, odstęp od
  innych elementów.

## Co obsługuje sam widget

- **Zmniejszenie do 75%, nigdy poniżej 11 px.** Jeśli tekst w języku
  strony nie mieści się w ramce, widget stopniowo zmniejsza czcionkę
  do maksymalnie 75%. Najmniejsza czcionka tekstu pozostaje
  przy tym na ekranie o wielkości co najmniej 11 px; jeśli jest już tak mała,
  nie jest zmniejszana. Pojedyncze słowo, które jest szersze niż ramka,
  liczy się tak samo jak zbyt duża liczba wierszy.
- **Dzielenie wyrazów.** Teksty są dzielone zgodnie z językiem treści.
- **Nigdy nie przycinaj.** To, co nawet po zmniejszeniu nie mieści się, wystaje widocznie poza
  ramkę zamiast zostać przycięte. Może wtedy zakrywać inne
  elementy. Na stronie tekst jest przycinany tylko przy prawym i lewym brzegu
  widżetu, aby strona nie przewijała się w bok. W
  trybie pełnoekranowym grafika ma wokół siebie margines o szerokości 4 rem (64 px);
  Wypadające elementy w górę lub w lewo pozostają dostępne, o ile mieszczą się w tym marginesie; te wykraczające poza niego zostaną
  tam przycięte.
- **Wskazówka w podglądzie.** Podgląd w edytorze otacza zmniejszone
  teksty żółtą ramką, a te, które wykraczają poza ramkę – czerwoną, oraz podaje ich liczbę. Na stronie
  nic z tego nie jest widoczne.
- Nie zastępuje to bufora: po zaimportowaniu grafiki sprawdź ją w
  widokach **Komputer** i **Urządzenie mobilne** w górnej części okna. Podgląd
  pokazuje czcionkę strony, a obszar edytora – nie.
