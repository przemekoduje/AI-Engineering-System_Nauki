# 📑 Research Ledger: Advanced RAG vs Long Context Windows

W ramach **Questu 2: Zautomatyzowany Skryba**, przeprowadziłem automatyczny research i zasiliłem naszą bazę wiedzy w NotebookLM.

## 🗂️ Dodane Źródła (Ground Truth)
Następujące materiały zostały automatycznie zaindeksowane w notesie `AI Engineering: Context Mastery`:
1.  **[Contextual Retrieval Anthropic](https://www.anthropic.com/news/contextual-retrieval)** – Metoda „Contextual BM25” i ryczałtowe poprawianie precyzji RAG o 49%.
2.  **[Lost in the Middle (ArXiv)](https://arxiv.org/abs/2307.03172)** – Kluczowy dokument o tym, jak LLM gubią informacje w środku długiego kontekstu (U-Shaped performance).
3.  **[Query Transformations (LangChain)](https://blog.langchain.dev/query-transformations/)** – Techniki przekształcania pytań użytkownika w celu lepszego dopasowania do bazy wiedzy.

## 💡 Kluczowe Wnioski (Key Insights)
*   **Contextual Retrieval:** Anthropic udowodnił, że dodanie małych fragmentów kontekstu do każdego kawałka (chunk) danych dramatycznie zmniejsza błędy wyszukiwania.
*   **Hierarchia ma znaczenie:** Nie wystarczy „wrzucić wszystkiego” do długiego okna kontekstowego. Najważniejsze fakty muszą być na początku lub na końcu okna (zgodnie z prawami „Lost in the Middle”).
*   **Agentic RAG:** Przyszłość to agenci, którzy decydują, *jakiego* narzędzia użyć, a nie tylko pasywnie szukają tekstu.

---
## 🏔️ Obsidian Integration Tip
W Obsidianie możesz stworzyć link do tego raportu w swoim głównym pliku projektu. Dopisz w `initial.md`:
`Wnioski z researchu: [[research/001_rag_vs_long_context]]`

Dzięki temu Twoja mapa wiedzy (Graph View) połączy cel projektu z konkretnymi wynikami moich poszukiwań.
