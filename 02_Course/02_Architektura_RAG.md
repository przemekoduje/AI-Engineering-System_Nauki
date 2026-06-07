# 🏗️ Lekcja 2: Architektura RAG - Firmowy Mózg

W tej lekcji nauczysz się, jak zamienić surowe dokumenty Twojej firmy (PDFy, e-maile, cenniki) w żywą bazę wiedzy, z której AI korzysta w czasie rzeczywistym. To jest serce **AI Engineeringu**.

---

## 🧠 1. Czym jest RAG (Retrieval-Augmented Generation)?
RAG to technika, która pozwala AI „doczytać” informacje z Twoich prywatnych plików, zanim odpowie na pytanie. 

**Analogia:** 
*   **Bez RAG:** AI odpowiada z pamięci (tak jakby pisała maturę bez żadnych pomocy).
*   **Z RAG:** AI ma przed sobą otwartą książkę (Twoje dane) i przepisuje z niej fakty, upewniając się, że się nie myli.

---

## 🛠️ 2. Najtańszy Stos Technologiczny (Micro-Biz Ready)
Dla małej firmy liczy się brak stałych kosztów. Oto optymalny zestaw na 2025 rok:

| Komponent | Zalecenie | Koszt |
| :--- | :--- | :--- |
| **Baza Wektorowa** | **PostgreSQL + pgvector** | 0 zł (jeśli masz już bazę) |
| **Model Embeddings** | **OpenAI text-embedding-3-small** | Grosze za miliony słów |
| **Framework** | **LangChain / LlamaIndex** | Darmowy (Open Source) |
| **LLM** | **Claude 3.5 Sonnet / Gemini 2.0 Flash** | Pay-as-you-go |

---

## 📐 3. Proces RAG w 4 krokach

### Krok 1: Segmentacja (Chunking)
Nie wrzucamy całej książki na raz. Dzielimy ją na małe, logiczne fragmenty (chunki) po ok. 500-1000 znaków.
> [!TIP]
> **Złota zasada:** Fragmenty muszą mieć sens. Lepiej uciąć tekst po kropce niż w połowie zdania.

### Krok 2: Wektoryzacja (Embeddings)
Zamieniamy tekst na liczby. Dzięki temu komputer wie, że „samochód” i „auto” to prawie to samo, bo ich liczby są do siebie podobne w przestrzeni.

### Krok 3: Wyszukiwanie Semantyczne
Gdy klient pyta: „Jak mogę kupić Wasz produkt?”, system szuka fragmentów tekstu, które mają „najbliższe” liczby do tego pytania.

### Krok 4: Generowanie (Grounding)
Wysyłamy do AI pytanie + znalezione fragmenty z instrukcją: *„Odpowiedz TYLKO na podstawie tych danych. Jeśli nie wiesz, przyznaj się”*. To eliminuje halucynacje.

---

## 📈 4. Dlaczego to ważne dla Mikro-Biznesu?
1. **Oszczędność czasu:** Twoi pracownicy lub Ty nie musicie szukać plików – AI robi to w sekundę.
2. **Precyzja:** AI nie zgaduje Twoich cen – ono je odczytuje z aktualnego cennika.
3. **Skalowalność:** Możesz obsługiwać 100 klientów na raz tą samą wiedzą.

---

## 🛠️ Zadanie (Twoje Lab):
1.  Kliknij w **„Odtwórz w Modalu”** (Esencja Audio) – tym razem posłuchaj o tym, jak RAG ratuje małe firmy przed chaosem danych.
2.  Zastanów się: Jaki JEDEN dokument w Twojej firmie zaoszczędziłby Ci najwięcej czasu, gdyby AI znało go na pamięć?

---
[[02_Course/01_Anatomia_Kontekstu|Poprzednia Lekcja]] | [[TWOJA_NAUKA|Powrót do Centrum]]
