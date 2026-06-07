# 📘 Lekcja 1: Anatomia Kontekstu (Micro-Business Edition)

Witaj w pierwszej lekcji Twojej drogi od "Zera do Fachowca". Zaczynamy od fundamentu, od którego zależy nie tylko jakość odpowiedzi AI, ale przede wszystkim **Twoje koszty i czas**.

---

## 🏗️ 1. Czym jest Kontekst w LLM?
Wyobraź sobie, że AI to genialny stażysta, który ma jednak zanik pamięci krótkotrwałej. Każda Twoja wiadomość to dla niego całkowicie nowa rozmowa.
**Kontekst** to wszystko, co „wlewasz” do jego głowy, zanim zada mu pytanie:
*   Twoje poprzednie maile.
*   Twoja baza klientów.
*   Twoje zasady biznesowe.

### System Tokenowy (Twoja waluta)
LLM nie czyta liter, ale **tokeny** (średnio 1000 tokenów to ok. 750 słów). 
> [!IMPORTANT]
> **Dla mikro-biznesu:** Każdy token kosztuje. Jeśli wyślesz 50 stron PDF-a, żeby zapytać o jedną datę, przepalasz budżet. Naszym celem jest **Precision Context Injection** – dostarczanie tylko tego, co niezbędne.

---

## ⚠️ 2. Okno Kontekstowe i jego pułapki
Modele takie jak Gemini 2.0 mają ogromne okna kontekstowe (nawet 2 miliony tokenów). Możesz tam wrzucić całą historię swojej firmy, ale...

### Zjawisko "Lost in the Middle"
Badania (które mamy w bibliotece) dowiodły, że AI najlepiej radzi sobie z danymi na **początku** i na **końcu** swojego okna pamięci. To, co jest w środku, często zostaje zignorowane.

**Zasada Inżynierska:** 
Jeśli masz krytyczną instrukcję dla AI (np. „Nigdy nie dawaj rabatu większego niż 10%”), to musi ona być na samym końcu promptu, tuż przed pytaniem.

---

## 💡 3. Praktyka: Jak „karmić” AI w mikro-firmie?
Zastosujmy nasz model **RACEF** z lekcji zerowej:

1.  **R (Role):** *Jesteś ekspertem ds. obsługi klienta w mojej małej palarni kawy.*
2.  **A (Action):** *Odpisz na ten reklamacyjny e-mail.*
3.  **C (Context):** *Oto nasza polityka zwrotów: [Tu wklejasz tylko istotny fragment, nie całą stronę].*
4.  **E (Example):** *Oto jak odpisałem poprzednio: [Przykład].*
5.  **F (Format):** *Odpisz w formacie uprzejmego e-maila, maks 3 akapity.*

---

## 🛠️ Twoje Zadanie (Laboratorium)
Otwórz swojego Obsidiana i spróbuj przeredagować jeden ze swoich ostatnich promptów, używając metody **Top/Bottom Loading**. Najważniejszą instrukcję daj na samym końcu. 

### 🎧 Co teraz?
Sprawdź w `TWOJA_NAUKA.md`, czy Twoja esencja audio jest już gotowa. Posłuchaj jej, aby usłyszeć, jak te koncepcje przekładają się na realną strategię biznesową.

---
[[TWOJA_NAUKA|Powrót do Centrum Nauki]] | [[02_Anatomia_RAG|Następna Lekcja (Wkrótce)]]
