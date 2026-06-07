# 🧠 Lekcja 3: Contextual Retrieval – Wyższy Poziom RAG

W poprzednich lekcjach nauczyliśmy się, jak dostarczać dane do AI. Jednak w mikro-biznesie, gdzie precyzja to pieniądz, klasyczny RAG często zawodzi. Dlaczego? Bo tnie Twoje dokumenty na kawałki, które tracą sens.

## 📉 Problem: Utrata Kontekstu (Context Loss)

Wyobraź sobie, że masz instrukcję serwisową:
- **Rozdział A:** Naprawa silnika X.
- **Punkt 5:** "Dokręć śrubę momentem 20Nm."

Jeśli RAG wyciągnie tylko "Punkt 5", AI nie wie, o jaki silnik chodzi. Może podać złą informację, co doprowadzi do awarii.

## 🚀 Rozwiązanie: Contextual Retrieval

Technika ta polega na tym, że zanim podzielimy dokument na fragmenty (chunki), prosimy AI (np. Claude 3.5 Sonnet), aby dodało do każdego kawałka **mini-streszczenie całego dokumentu**.

### Przykład "Augmented Chunk":
> **[KONTEKST]:** *Jest to fragment instrukcji serwisowej silnika modelu X, sekcja dotycząca montażu głowicy.*
> **[TREŚĆ]:** Punkt 5: Dokręć śrubę momentem 20Nm.

Teraz AI ma 100% pewności, o czym mówi.

## 🛠️ Trzy Filary Nowoczesnego Wyszukiwania

Aby Twój "Firmowy Mózg" był niezawodny, używamy kombinacji:

1.  **Semantic Search (Embeddings):** Szukanie po sensie (np. "ile siły do śruby").
2.  **BM25 (Keyword Search):** Szukanie po słowach kluczowych (np. "20Nm", "Silnik X").
3.  **Reranking:** AI na końcu sprawdza top 10 wyników i układa je od najbardziej trafnego.

## 💸 Dlaczego to jest ważne dla Mikro-Biznesu?

- **Mniej halucynacji:** AI rzadziej "zmyśla", bo ma jasny kontekst.
- **Szybkość:** Znalezienie właściwej informacji w 1000 dokumentów trwa ułamki sekundy.
- **Oszczędność:** Dzięki "Prompt Caching" od Anthropic, dodawanie kontekstu do tysięcy plików jest tańsze niż kiedykolwiek.

---
*Zadanie dla Ciebie: Pomyśl, który dokument w Twojej firmie jest najbardziej skomplikowany. To on najbardziej zyska na Contextual Retrieval.*
