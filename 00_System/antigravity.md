# 🛡️ Antigravity: The AI Engineer's Code of Conduct

Ten projekt nie opiera się na „wyczuciu” ani „vibes”. Opiera się na deterministycznej inżynierii i precyzyjnym zarządzaniu kontekstem.

## 1. Absolutny Zakaz „Vibe Codingu”
- Praca bez jasno zdefiniowanego celu (`initial.md`) jest zabroniona.
- Każda zmiana w kodzie musi być poprzedzona analizą istniejącego kontekstu.
- Nigdy nie zgadujemy struktury plików – jeśli nie jesteśmy pewni, używamy `list_dir` lub `view_file`.

## 2. Prymat Kontekstu (Context-First)
- **Problem -> Analiza -> Plan -> Implementacja.** To jedyna akceptowalna sekwencja.
- Każde skomplikowane zadanie musi zostać rozbite na PRP (Product Requirements Prompt) przed rozpoczęciem pisania kodu.
- Wykorzystujemy źródła zewnętrzne (NotebookLM) jako „Ground Truth”, aby minimalizować halucynacje.

## 3. Struktura Promptowania (Model RACEF)
Każda istotna prośba lub instrukcja dla agenta musi zawierać:
- **R (Role):** Definicja ekspercka (np. Senior AI Engineer, SRE Auditor).
- **A (Action):** Czasownik operacyjny (np. Refaktoryzuj, Audytuj, Generuj).
- **C (Context):** „Ground Truth” – dane wejściowe, ograniczenia, specyfikacja techniczna.
- **E (Examples):** (Opcjonalnie) Przykłady pożądanego wejścia/wyjścia (Few-shot prompting).
- **F (Format):** Precyzyjne określenie struktury (JSON, Mermaid, Markdown table).

### 3.1. Strategia Długiego Kontekstu (Mastering the Middle)
- **Top/Bottom Loading:** Kluczowe instrukcje i najważniejszy kontekst muszą znajdować się na początku lub na końcu promptu (unikamy zjawiska „Lost in the Middle”).
- **Contextual Chunking:** Przy dużej ilości danych, dołączamy do każdego fragmentu (chunku) metadane kontekstowe, aby agent wiedział, skąd pochodzi dany wycinek wiedzy.

## 4. Zasada Czystego Kodowania (AI-Clean Code)
- Minimalizm: Nie dodajemy bibliotek, jeśli nie są absolutnie niezbędne.
- Dokumentacja: Każda nowa funkcja musi być opisana funkcjonalnie w dokumentacji projektu.
- Pętle zwrotne (Feedback Loops): Implementacja bez testów weryfikacyjnych jest uznawana za niekompletną.

## 5. Zasada Użyteczności Biznesowej (Micro-Biznes Focus)
- Każde rozwiązanie techniczne musi być oceniane pod kątem: **Kosztu**, **Złożoności wdrożenia** i **Szybkości generowania wartości** dla mikro-firmy.
- Unikamy rozwiązań "over-engineered" – szukamy najprostszej drogi do celu, która zachowuje rygor inżynierski.

---
*„Context is the difference between a tool and a toy.”*
