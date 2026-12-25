import assert from 'node:assert/strict';
import { test } from 'node:test';
import { copyProblems } from './lib/copy-rules.mjs';

const broken = [
  ['Klima-Kar działa od 1989 roku.'],
  ['Montujemy ogrzewacze postojowe.'],
  ['Jesteśmy jednym z nielicznych warsztatów w Polsce z R744.'],
  ['To bezawaryjne i niezawodne urządzenie.'],
  ['Odpowiadamy na zapytania w ciągu 24 godzin.'],
  ['To są ceny orientacyjne.'],
  ['Dezynfekcja ultradźwiękowa klimatyzacji', '/dezynfekcja/'],
  ['Preparat podajemy na parownik pod wysokim ciśnieniem.'],
  ['Wykonujemy też ozonowanie wnętrza.', '/klimatyzacja/'],
  ['Obsługujemy czynniki R134a, R12 i R744.'],
  ['Serwis R744 z dodaniem barwnika UV.'],
  ['ul. Grota Roweckiego 129'],
  ['Mamy duży parking.'],
  ['Zamontujemy części klienta.'],
  ['Naprawiamy skraplacze i parowniki.'],
  ['Godzina pracy zużywa paliwo za 3 zł.'],
  ['Zapraszamy!'],
  ['Zimą grzejemy ❄️'],
  ['Udzielamy 12 miesięcy gwarancji na naprawę.'],
];

const correct = [
  ['Wrocław — w chłodnictwie od 1989 roku, jako Klima-Kar od 1999.'],
  ['Takie dogrzewacze można przerobić na pełnoprawne ogrzewanie postojowe.'],
  ['Dezynfekcja metodą ultradźwiękową: preparat rozpylamy urządzeniem ultradźwiękowym.', '/dezynfekcja/'],
  ['Układ R744 pracuje pod wysokim ciśnieniem.'],
  ['Oprócz dezynfekcji możemy dodatkowo wykonać ozonowanie.', '/dezynfekcja/'],
  ['Układy na R12 napełniamy zamiennikiem albo przerabiamy na R134a (retrofit).'],
  ['Uzupełnienie oleju i barwnika UV (w układach R744 bez barwnika).'],
  ['Nie montujemy części powierzonych przez klientów.'],
  ['Gdy rozszczelni się chłodnica, naprawa chłodnicy nie jest objęta gwarancją.'],
  ['Naprawa przewodów, wymiana chłodnic i parowników, regeneracja sprężarek.'],
  ['Pobiera od 0,1 do 0,27 litra paliwa na godzinę pracy.'],
  ['Producenci części często dają tylko 12 miesięcy — u nas zawsze 24 miesiące gwarancji.'],
];

for (const [text, url] of broken) test(`rejects: ${text}`, () => assert.equal(copyProblems(text, url).length > 0, true));
for (const [text, url] of correct) test(`accepts: ${text}`, () => assert.deepEqual(copyProblems(text, url), []));
