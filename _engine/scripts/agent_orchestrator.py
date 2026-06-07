import os
import json
import asyncio
import re
from pathlib import Path
from ddgs import DDGS
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

BASE_DIR = Path(__file__).resolve().parent.parent
WEB_APP_PUBLIC = BASE_DIR / 'web-app' / 'public'
COURSE_META_FILE = WEB_APP_PUBLIC / 'course_metadata.json'
MULTI_STATUS_FILE = WEB_APP_PUBLIC / 'multimedia_status.json'
LESSONS_DIR = WEB_APP_PUBLIC / 'lessons'

def log_status(meta, msg):
    print(msg)
    if "logs" not in meta:
        meta["logs"] = []
    meta["logs"].append(msg)
    try:
        with open(COURSE_META_FILE, "w", encoding="utf-8") as f:
            json.dump(meta, f, indent=2)
    except Exception as e:
        print(f"Nie udało się zapisać logu: {e}")

async def process_new_request(meta, session):
    topic = meta.get("topic", "Nieznany temat")
    print(f"\n🚀 Rozpoczynam misję badawczą: {topic}")
    if "logs" not in meta:
        meta["logs"] = []
        
    # 1. Tworzenie notatnika w NotebookLM
    log_status(meta, f"📒 Tworzę nowy notatnik NotebookLM dla: '{topic}'...")
    res = await session.call_tool("notebook_create", arguments={"title": topic})
    res_text = res.content[0].text
    
    notebook_id = ""
    try:
        nb_data = json.loads(res_text)
        notebook_id = nb_data.get("notebook_id") or nb_data.get("id") or ""
    except json.JSONDecodeError:
        pass
    
    if not notebook_id:
        match = re.search(r'([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})', res_text)
        if match:
            notebook_id = match.group(1)
        else:
            notebook_id = res_text.strip()
            
    meta["notebook_id"] = notebook_id
    log_status(meta, f"✅ Notatnik utworzony (ID: {notebook_id[:8]}...).")

    # 2. Research w DuckDuckGo
    log_status(meta, f"🔍 Szukam źródeł w sieci (DuckDuckGo)...")
    results = DDGS().text(topic, max_results=4)
    
    # 3. Wrzucanie tekstu
    for r in results:
        # Pomiń jeśli brak href
        if 'href' not in r: continue
        log_status(meta, f"Dodaję źródło: {r['href']}")
        try:
            await session.call_tool("notebook_add_url", {
                "notebook_id": notebook_id,
                "url": r['href']
            })
        except Exception as e:
            log_status(meta, f"Błąd wgrywania url {r['href']}: {e}")
            
    log_status(meta, "✅ Źródła wgrane. Czekam 25 sekund na zindeksowanie w modelu Gemini...")
    await asyncio.sleep(25)
    
    # 4. Tworzenie sylabusu
    log_status(meta, "🧠 Projektuję logiczną strukturę kursu na bazie dodanych źródeł...")
    prompt_syllabus = f"""
Jesteś zaawansowanym systemem edukacyjnym. Na podstawie dostarczonych do notatnika źródeł zaprojektuj strukturę kursu dla tematu "{topic}".
Zwróć TYLKO poprawny kod JSON (bez znaczników ```json).
Oczekiwana struktura:
{{
  "modules": [
    {{ "id": "lesson-1", "title": "Tytuł lekcji 1", "icon": "BookOpen" }},
    {{ "id": "lesson-2", "title": "Tytuł lekcji 2", "icon": "BookOpen" }},
    {{ "id": "lesson-3", "title": "Tytuł lekcji 3", "icon": "BookOpen" }}
  ]
}}
"""
    res_syllabus = await session.call_tool("notebook_query", arguments={
        "notebook_id": notebook_id,
        "query": prompt_syllabus
    })
    
    tool_response_text = res_syllabus.content[0].text.strip()
    try:
        tool_json = json.loads(tool_response_text)
        syllabus_text = tool_json.get("answer", tool_response_text)
    except Exception:
        syllabus_text = tool_response_text
        
    match = re.search(r'```(?:json)?\s*(\{.*\}|\[.*\])\s*```', syllabus_text, re.DOTALL)
    if match:
        syllabus_text = match.group(1)
    else:
        match = re.search(r'(\{.*\}|\[.*\])', syllabus_text, re.DOTALL)
        if match:
            syllabus_text = match.group(1)
            
    try:
        syllabus = json.loads(syllabus_text.strip())
        log_status(meta, "✅ Zbudowano architekturę kursu.")
    except Exception as e:
        log_status(meta, f"❌ Błąd układania sylabusu (AI nie zwróciło JSONa): {e}\\nRAW: {syllabus_text}")
        meta['status'] = 'error'
        meta['logs'].append("Przerwano z powodu błędu struktury.")
        with open(COURSE_META_FILE, "w", encoding="utf-8") as f:
            json.dump(meta, f, indent=2)
        return

    # 5. Generowanie tekstu lekcji
    LESSONS_DIR.mkdir(parents=True, exist_ok=True)
    multimedia_status = {}
    
    modules_list = []
    if isinstance(syllabus, dict):
        modules_list = syllabus.get('modules', syllabus.get('lessons', []))
    elif isinstance(syllabus, list):
        modules_list = syllabus
        
    if not modules_list:
        log_status(meta, f"❌ Błąd: wygenerowany sylabus jest pusty lub ma błędną strukturę. RAW: {json.dumps(syllabus)}")
        meta['status'] = 'error'
        with open(COURSE_META_FILE, "w", encoding="utf-8") as f:
            json.dump(meta, f, indent=2)
        return
    
    for mod in modules_list:
        log_status(meta, f"✍️ Opracowuję materiały dla modułu: {mod['title']}...")
        prompt_lesson = f"""
Napisz rozbudowaną, wyczerpującą treść edukacyjną dla lekcji pt. "{mod['title']}".
Korzystaj z informacji, które znajdują się w dołączonych do tego notatnika źródłach.
Używaj nagłówków Markdown (##, ###), list wypunktowanych i pogrubień. Zwróć tylko czysty kod Markdown (bez tagów z nazwą języka).
"""
        res_lesson = await session.call_tool("notebook_query", arguments={
            "notebook_id": notebook_id,
            "query": prompt_lesson
        })
        
        tool_resp_lesson = res_lesson.content[0].text.strip()
        try:
            lesson_json = json.loads(tool_resp_lesson)
            lesson_content = lesson_json.get("answer", tool_resp_lesson)
        except Exception:
            lesson_content = tool_resp_lesson
            
        content = lesson_content
        if content.startswith("```markdown"):
            content = content[11:]
        if content.endswith("```"):
            content = content[:-3]
            
        with open(LESSONS_DIR / f"{mod['id']}.md", "w", encoding="utf-8") as f:
            f.write(content.strip())
            
        multimedia_status[mod['id']] = {
            "status": "ready",
            "progress": 100,
            "hasVideo": False
        }
        log_status(meta, f"✅ Zapisano moduł: {mod['id']}")

    # 6. Aktualizacja plików dla Frontend'u
    with open(MULTI_STATUS_FILE, "w", encoding="utf-8") as f:
        json.dump(multimedia_status, f, indent=2)
        
    meta['status'] = 'ready'
    meta['ready'] = True
    meta['modules'] = modules_list
    log_status(meta, "🎉 Przekazuję gotowy kurs do aplikacji!")
    
    with open(COURSE_META_FILE, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

async def process_single_lesson(meta, session, lesson_id):
    notebook_id = meta.get("notebook_id")
    modules_list = meta.get("modules", [])
    mod = next((m for m in modules_list if m["id"] == lesson_id), None)
    
    if not notebook_id or not mod:
        print(f"Nie można wygenerować lekcji {lesson_id}: brak notatnika lub modułu.")
        return

    print(f"🤖 (Ponowne) Opracowywanie lekcji: {mod['title']}")
    prompt_lesson = f"""
Napisz rozbudowaną, wyczerpującą treść edukacyjną dla lekcji pt. "{mod['title']}".
Korzystaj z informacji, które znajdują się w dołączonych do tego notatnika źródłach.
Używaj nagłówków Markdown (##, ###), list wypunktowanych i pogrubień. Zwróć tylko czysty kod Markdown (bez tagów z nazwą języka).
"""
    try:
        res_lesson = await session.call_tool("notebook_query", arguments={
            "notebook_id": notebook_id,
            "query": prompt_lesson
        })
        tool_resp_lesson = res_lesson.content[0].text.strip()
        try:
            lesson_json = json.loads(tool_resp_lesson)
            lesson_content = lesson_json.get("answer", tool_resp_lesson)
        except Exception:
            lesson_content = tool_resp_lesson
            
        content = lesson_content
        if content.startswith("```markdown"):
            content = content[11:]
        if content.endswith("```"):
            content = content[:-3]
            
        with open(LESSONS_DIR / f"{lesson_id}.md", "w", encoding="utf-8") as f:
            f.write(content.strip())
            
        # Aktualizacja statusu
        if MULTI_STATUS_FILE.exists():
            with open(MULTI_STATUS_FILE, "r", encoding="utf-8") as f:
                multimedia_status = json.load(f)
        else:
            multimedia_status = {}
            
        multimedia_status[lesson_id] = {
            "status": "ready",
            "progress": 100,
            "hasVideo": False
        }
        with open(MULTI_STATUS_FILE, "w", encoding="utf-8") as f:
            json.dump(multimedia_status, f, indent=2)
            
        print(f"✅ Lekcja {lesson_id} wygenerowana pomyślnie.")
    except Exception as e:
        print(f"❌ Błąd podczas generowania pojedynczej lekcji {lesson_id}: {e}")

async def main():
    print("🤖 Agent Orkiestrator (NotebookLM MCP Edition) uruchomiony.")
    print("Łączę się z lokalnym serwerem MCP NotebookLM...")
    
    server_params = StdioServerParameters(
        command="/Users/przemyslawrakotny/.local/bin/notebooklm-mcp",
        args=[],
        env=os.environ.copy()
    )

    async with stdio_client(server_params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            print("✅ Połączono z NotebookLM MCP. Nasłuchuję zmian żądań z aplikacji...")
            
            while True:
                if COURSE_META_FILE.exists():
                    try:
                        with open(COURSE_META_FILE, "r", encoding="utf-8") as f:
                            meta = json.load(f)
                        
                        if meta.get("status") == "researching":
                            await process_new_request(meta, session)
                        elif "generate_lesson" in meta and meta["generate_lesson"]:
                            lesson_id = meta["generate_lesson"]
                            meta.pop("generate_lesson", None)
                            # Save immediately so we don't trigger it twice
                            with open(COURSE_META_FILE, "w", encoding="utf-8") as fw:
                                json.dump(meta, fw, indent=2)
                            await process_single_lesson(meta, session, lesson_id)
                    except json.JSONDecodeError:
                        pass
                    except Exception as e:
                        print(f"Błąd podczas pracy: {e}")
                
                await asyncio.sleep(2)

if __name__ == "__main__":
    asyncio.run(main())
