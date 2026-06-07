# 🤖 Lekcja 4: Agentic Architecture – Pamięć, MCP i Koniec Vibe Codingu

To jest moment, w którym Twój system przestaje być prostym czatem, a staje się autonomicznym pracownikiem. Dzięki analizie **43 źródeł technicznych**, zdefiniujemy teraz architekturę, która pozwoli Ci budować agentów klasy Enterprise.

## 🧠 Pamięć Agentowa: Jak AI "Pamięta"?

Klasyczne LLM mają amnezję – każda rozmowa to czysta karta. Profesjonalna inżynieria kontekstu wprowadza dwa rodzaje pamięci:

1.  **Semantic Memory (Pamięć Semantyczna):** Twój RAG. Wiedza o firmie, dokumentacja, procedury. Używamy tu wektorowych baz danych (np. Redis, Pinecone).
2.  **Episodic Memory (Pamięć Epizodyczna):** Historia Twojej pracy z agentem. Agent pamięta, że wczoraj prosiłeś o zmianę formatu raportu i dzisiaj robi to automatycznie (narzędzia takie jak **Mem0** lub **LangGraph**).

## 🔌 Protokół MCP (Model Context Protocol)

To największa rewolucja 2024/2025 roku od Anthropic. **MCP** to otwarty standard, który pozwala łączyć dowolne źródło danych (Twoją bazę SQL, pliki lokalne, Google Drive) z dowolnym modelem AI za pomocą jednego "konektora".

> **Zasada:** Nie wklejasz danych do AI. Dajesz AI "narzędzie", którym samo sięga po dane, gdy są mu potrzebne.

## 📉 Token Economics: Optymalizacja i Kontekst

Mając 43 źródła, nie możesz wpychać wszystkiego do jednego promptu. To "Context Rot" – model gubi się w nadmiarze informacji. 
- **Context Pruning:** Wycinanie nieistotnych części tekstu przed wysłaniem do modelu.
- **Prompt Caching:** Mechanizm, który sprawia, że za raz wysłany, wielki kontekst płacisz ułamek ceny przy kolejnych pytaniach.

## 🏗️ Od Vibe Coding do Professional Engineering

"Vibe Coding" (pisanie promptów "na czuja") odchodzi do lamusa. Przyszłość to:
- **Modularność:** Rozbijanie dużych zadań na małych agentów (np. jeden od researchu, drugi od pisania kodu).
- **Ewaluacja:** Testowanie, czy zmiana w prompcie faktycznie poprawiła wynik, czy tylko "wydaje nam się", że jest lepiej.

---
*Zadanie dla Ciebie: Wejdź w menu "Agenci" w aplikacji i zobacz, jak nowa wiedza o MCP zmienia sposób, w jaki planujesz swój workflow.*
