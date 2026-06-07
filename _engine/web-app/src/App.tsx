import { useState, useEffect, useRef } from 'react';
import Markdown from 'markdown-to-jsx';
import { BookOpen, Library, Award, CheckCircle, X, Play, ChevronRight, Loader2, Download, Video, Search, ArrowRight } from 'lucide-react';


function App() {
  const [view, setView] = useState('home'); 
  const [topic, setTopic] = useState('');
  const [activeTab, setActiveTab] = useState('initial');
  const [modalType, setModalType] = useState(null); 
  const [multimediaStatus, setMultimediaStatus] = useState({});
  const [lessonContent, setLessonContent] = useState('');
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [modules, setModules] = useState([
    { id: 'initial', title: 'Wprowadzenie', icon: <Library size={18} /> },
  ]);
  const [currentCourse, setCurrentCourse] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [recentTopics, setRecentTopics] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentTopics');
    if (saved) {
      try {
        setRecentTopics(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const formatTime = (time: number) => {
    if (isNaN(time)) return '00:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Persistence: We strictly follow Tabula Rasa now.
  // We only check for existing metadata to allow "Resume" if user wanted it, 
  // but by default we start fresh.
  useEffect(() => {
    const checkExisting = async () => {
      try {
        const res = await fetch('/course_metadata.json?t=' + Date.now());
        const data = await res.json();
        if (data.ready) {
          setCurrentCourse(data);
        }
      } catch (e) {}
    };
    checkExisting();
  }, []);

  // Load dynamic modules only when ready
  const [isSyllabusReady, setIsSyllabusReady] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (view === 'dashboard') {
      const fetchMetadata = async () => {
        try {
          const res = await fetch('/course_metadata.json?t=' + Date.now());
          const data = await res.json();
          
          if (data.ready) {
            setLogs(data.logs || []);
            const mapped = data.modules.map(m => ({
              ...m,
              icon: m.icon === 'Library' ? <Library size={18} /> : <BookOpen size={18} />
            }));
            setModules(mapped);
            setIsSyllabusReady(true);
            setIsLoadingContent(false);
          } else {
            setLogs(data.logs || []);
            setIsSyllabusReady(false);
          }
        } catch (err) {
          console.error("Metadata not ready", err);
        }
      };
      
      fetchMetadata();
      const interval = setInterval(fetchMetadata, 1000); // Poll for syllabus readiness and logs
      return () => clearInterval(interval);
    }
  }, [view, topic]);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Poll for multimedia status
  useEffect(() => {
    if (view !== 'dashboard') return;
    const pollStatus = async () => {
      try {
        const res = await fetch('/multimedia_status.json?t=' + Date.now());
        const data = await res.json();
        setMultimediaStatus(data);
      } catch (err) {
        console.error("Status bridge unavailable", err);
      }
    };
    pollStatus();
    const interval = setInterval(pollStatus, 3000);
    return () => clearInterval(interval);
  }, [view]);

  // Fetch content
  useEffect(() => {
    if (view === 'home') return;
    if (activeTab === 'initial') {
      setLessonContent(`
# Gotowy do nauki: ${topic}?
Przygotowuję dla Ciebie spersonalizowany kurs. W procesie wykorzystuję **Deep Research** najlepszych dostępnych źródeł, syntezę AI oraz wielomodalne generowanie materiałów (tekst/audio/wideo).

### Jak korzystać z tego narzędzia?
1. **Śledź postęp:** Na dole ekranu zobaczysz pasek generowania materiałów.
2. **Czytaj i Słuchaj:** Każda lekcja zawiera esencję merytoryczną oraz nagranie Audio/Video.
3. **Interakcja:** Możesz poprosić o pogłębienie dowolnego wątku w trakcie nauki.

*Trwa generowanie spisu treści...*
      `);
      return;
    }

    const fetchContent = async () => {
      // If the lesson is not yet generated according to our status tracker, 
      // show the generate button immediately without trying to fetch a non-existent file.
      const statusObj = (multimediaStatus as any)[activeTab] || { status: 'waiting', progress: 0 };
      
      if (statusObj.status === 'waiting') {
        const waitingCta = `
<div class="generate-cta">
  <div class="icon-pulse"><BookOpen size={48} color="#4285F4" /></div>
  <h2>Materiały do tej lekcji czekają na syntezę</h2>
  <p>Silnik AI jest gotowy do opracowania merytoryki dla modułu: <b>${currentModule?.title || activeTab}</b></p>
  <button id="gen-btn" class="btn-primary-large">
    <Play size={18} /> GENERUJ TREŚĆ LEKCJI
  </button>
</div>
        `;
        if (lessonContent !== waitingCta) setLessonContent(waitingCta);
        setIsLoadingContent(false);
        return;
      }

      if (statusObj.status === 'creating' || statusObj.status === 'researching') {
        setLessonContent('');
        setIsLoadingContent(true);
        return;
      }

      setIsLoadingContent(true);
      try {
        const res = await fetch(`/lessons/${activeTab}.md?t=` + Date.now());
        if (!res.ok) throw new Error(`Status error: ${res.status}`);
        
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("text/html")) {
           throw new Error("Received HTML instead of Markdown");
        }

        const text = await res.text();
        
        // Final sanity check for HTML tags at the beginning
        const trimmed = text.trim();
        if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html') || trimmed.startsWith('<head') || (trimmed.startsWith('<div') && trimmed.includes('<body>'))) {
           throw new Error('Invalid content format (HTML detected)');
        }
        
        // Only update if content has changed to prevent scroll jumps
        if (text !== lessonContent) {
          setLessonContent(text);
        }
      } catch (err) {
        console.warn("Failed to load lesson:", err.message);
        setLessonContent(`
<div class="generate-cta">
  <div class="icon-pulse"><BookOpen size={48} color="#4285F4" /></div>
  <h2>Materiały wymagają (ponownej) generacji</h2>
  <p>System nie mógł odnaleźć merytoryki dla modułu: <b>${currentModule?.title || activeTab}</b>.</p>
  <button id="gen-btn" class="btn-primary-large">
    <Play size={18} /> GENERUJ TREŚĆ LEKCJI
  </button>
</div>
        `);
      } finally {
        setIsLoadingContent(false);
      }
    };
    fetchContent();
  }, [activeTab, view, topic, (multimediaStatus as any)[activeTab]?.status]);

  // Listener for the dynamic generate button
  useEffect(() => {
    const btn = document.getElementById('gen-btn');
    if (btn) {
      const handleGen = () => {
        fetch('/api/generate-lesson', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic, lessonId: activeTab })
        });
      };
      btn.addEventListener('click', handleGen);
      return () => btn.removeEventListener('click', handleGen);
    }
  }, [lessonContent]);

  const handleStart = (e: any, forcedTopic?: string) => {
    if (e && e.preventDefault) e.preventDefault();
    const finalTopic = forcedTopic || topic;
    if (!finalTopic.trim()) return;
    
    // Zapisz do historii
    setRecentTopics(prev => {
      const newTopics = [finalTopic, ...prev.filter(t => t !== finalTopic)].slice(0, 5);
      localStorage.setItem('recentTopics', JSON.stringify(newTopics));
      return newTopics;
    });

    // Reset state for new topic (Tabula Rasa)
    setIsSyllabusReady(false);
    setTopic(finalTopic);
    setModules([{ id: 'initial', title: 'Wprowadzenie', icon: <Library size={18} /> }]);
    setLessonContent('');
    setActiveTab('initial');
    setView('dashboard');
    
    // Call backend to init research
    fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: finalTopic })
    });
  };

  const currentModule = modules.find(m => m.id === activeTab) || modules[0];
  const currentStatus = multimediaStatus[activeTab] || { status: 'creating', progress: 5 };

  if (view === 'home') {
    return (
      <div className="home-container fade-in">
        <div className="brand" style={{ position: 'absolute', top: '2rem', left: '2.5rem', fontSize: '1.2rem' }}>
          <Award size={24} />
          <span>LEARNING ENGINE</span>
        </div>
        
        <div className="search-box">
          {currentCourse && (
            <div className="resume-banner scale-in" style={{
              background: 'rgba(66, 133, 244, 0.05)',
              border: '1px solid rgba(66, 133, 244, 0.2)',
              borderRadius: '1rem',
              padding: '1.5rem',
              marginBottom: '3rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              textAlign: 'left'
            }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--primary-color)', fontWeight: 700, marginBottom: '0.25rem' }}>OSTATNIO OPRACOWANE:</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{currentCourse.topic}</div>
              </div>
              <button 
                onClick={() => {
                  setTopic(currentCourse.topic);
                  setView('dashboard');
                }}
                className="btn-primary"
                style={{ padding: '0.75rem 1.5rem', borderRadius: '2rem' }}
              >
                WZNÓW PRACĘ <ChevronRight size={18} />
              </button>
            </div>
          )}

          <h1 style={{ textAlign: 'center', fontSize: '3rem', marginBottom: '3rem', fontWeight: 800 }}>
            Czego chcesz się nauczyć?
          </h1>
          <form onSubmit={handleStart} style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input 
              className="search-input"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Wpisz temat (np. Automatyzacja sprzedaży z AI)..."
              autoFocus
            />
            <button type="submit" style={{
              position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)',
              background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '50%',
              width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer'
            }}>
              <ArrowRight size={20} />
            </button>
          </form>

          {recentTopics.length > 0 && (
            <div className="recent-topics fade-in" style={{ marginTop: '2rem', textAlign: 'center' }}>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', marginBottom: '1rem' }}>Ostatnie 5 zadań:</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
                {recentTopics.map((t, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleStart(null, t)}
                    style={{
                      background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                      color: 'var(--text-primary)', padding: '0.5rem 1rem', borderRadius: '1.5rem',
                      fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container fade-in">
      {isSyllabusReady && (
        <aside className="sidebar">
          <div className="brand" onClick={() => setView('home')} style={{ cursor: 'pointer' }}>
            <Award size={24} />
            <span>LEARNING ENGINE</span>
          </div>
          <div style={{ marginTop: '0.5rem', padding: '0 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Temat: {topic}
          </div>
          <nav style={{ marginTop: '2rem' }}>
            <ul className="module-list">
              {modules.map((mod: any) => (
                <li 
                  key={mod.id}
                  className={`module-item ${activeTab === mod.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(mod.id)}
                >
                  {mod.icon}
                  <span style={{ flex: 1 }}>{mod.title}</span>
                  <ChevronRight size={14} />
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      )}

      <main className="main-content" style={{ paddingBottom: '120px', marginLeft: isSyllabusReady ? '0' : 'auto', marginRight: isSyllabusReady ? '0' : 'auto', maxWidth: isSyllabusReady ? 'none' : '900px' }}>
        {!isSyllabusReady ? (
          <div style={{ 
            minHeight: '80vh', display: 'flex', flexDirection: 'column', 
            alignItems: 'center', justifyContent: 'center'
          }} className="fade-in">
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>Budowanie wiedzy...</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', textAlign: 'center', marginBottom: '2rem' }}>
              Cel: <span style={{ color: 'var(--primary-color)', fontWeight: 700 }}>{topic}</span>
            </p>
            
            <div className="chat-container">
              {/* Wiadomość Użytkownika */}
              <div className="chat-message user-message fade-in">
                <div className="avatar user-avatar">U</div>
                <div className="message-bubble user-bubble">
                  Proszę o przygotowanie kompletnego kursu na temat: <strong>{topic}</strong>
                </div>
              </div>

              {/* Wiadomość Systemu/AI */}
              <div className="chat-message ai-message fade-in" style={{ animationDelay: '0.2s' }}>
                <div className="avatar ai-avatar">
                  <Award size={18} />
                </div>
                <div className="message-bubble ai-bubble">
                  {logs.length === 0 && (
                    <div className="loading-dots">
                      <span>.</span><span>.</span><span>.</span>
                    </div>
                  )}
                  <div className="logs-list">
                    {logs.map((log, index) => {
                      const isLast = index === logs.length - 1;
                      // Oczyszczanie logu z początkowych emoji jeśli istnieją (do czystszego widoku)
                      const cleanLog = log.replace(/^[\u2700-\u27BF\u1F000-\u1F9FF\u2600-\u26FF]\s*/, '');
                      return (
                        <div key={index} className={`log-item fade-in ${isLast ? 'active-log' : 'completed-log'}`}>
                          {isLast ? (
                            <Loader2 size={16} className="spin icon" />
                          ) : (
                            <CheckCircle size={16} className="icon success-icon" />
                          )}
                          <span>{cleanLog}</span>
                        </div>
                      );
                    })}
                    <div ref={logsEndRef} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {activeTab !== 'initial' && currentStatus && (
              <div style={{
                background: 'white', borderBottom: '1px solid var(--border-color)',
                padding: '1.5rem 0', marginBottom: '2.5rem',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }} className="fade-in" key={`media-${activeTab}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: 1, maxWidth: '450px' }}>
                  <div style={{ 
                    width: '42px', height: '42px', 
                    background: currentStatus.status === 'ready' ? 'var(--primary-color)' : 'var(--bg-secondary)', 
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {currentStatus.status === 'ready' ? <CheckCircle color="white" size={24} /> : <Loader2 color="var(--primary-color)" size={24} className="spin" />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {currentStatus.status === 'ready' ? 'Materiały gotowe do nauki!' : 'Trwa synchronizacja...'}
                    </div>
                    <div style={{ width: '100%', height: '8px', background: '#F1F3F4', borderRadius: '4px', marginTop: '0.5rem', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${currentStatus.progress}%`, 
                          height: '100%', 
                          background: 'linear-gradient(90deg, var(--primary-color), var(--accent-color))', 
                          transition: 'width 0.8s ease' 
                        }}></div>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {currentStatus.hasVideo && (
                    <button 
                      className="btn-primary" 
                      style={{ background: '#ec4899', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      onClick={() => setModalType('video')}
                    >
                      <Video size={18} /> WIDEO
                    </button>
                  )}

                  <a href={`/${activeTab.replace('-', '')}_audio.m4a`} download className={currentStatus.status === 'ready' ? "btn-secondary" : "btn-secondary disabled"} style={{ padding: '0.7rem' }}>
                    <Download size={20} />
                  </a>
                </div>
              </div>
            )}

            <div className="content-inner fade-in" key={activeTab}>
              {isLoadingContent ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)', marginTop: '2rem' }}>
                  <Loader2 className="spin" /> Przygotowuję merytorykę...
                </div>
              ) : (
                <Markdown options={{
                  overrides: {
                    BookOpen: { component: BookOpen },
                    Play: { component: Play },
                  }
                }}>{lessonContent}</Markdown>
              )}
            </div>
          </>
        )}
      </main>

      {activeTab !== 'initial' && currentStatus?.status === 'ready' && (
        <div style={{ 
          position: 'fixed', bottom: 0, left: 0, width: '100%', 
          background: 'white', borderTop: '1px solid #eee', 
          padding: '1.25rem 2.5rem', zIndex: 1000,
          display: 'flex', alignItems: 'center', gap: '3rem',
          height: '92px', boxShadow: '0 -4px 20px rgba(0,0,0,0.03)'
        }} className="player-bar-animation">
          <div style={{ minWidth: '240px', maxWidth: '300px' }}>
            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentModule?.title || 'Lesson Title'}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '4px' }}>
              April 11, 2026
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <button 
              onClick={() => {
                const audio = document.getElementById('global-audio') as HTMLAudioElement;
                if (audio) {
                  if (audio.paused) {
                    audio.play().catch(err => {
                      console.warn("Brak pliku audio:", err);
                      alert("Moduł audio nie został jeszcze wygenerowany dla tej lekcji.");
                    });
                  } else {
                    audio.pause();
                  }
                }
              }}
              style={{ 
                background: 'transparent', border: '1px solid #111', 
                borderRadius: '50%', width: '40px', height: '40px', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                cursor: 'pointer' 
              }}
            >
              {isPlaying ? <X size={20} /> : <Play size={20} fill="#111" style={{ marginLeft: '3px' }} />}
            </button>
            <div style={{ fontSize: '0.8rem', color: '#111', minWidth: '40px', fontWeight: 600 }}>
              {formatTime(currentTime)}
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <input 
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={(e) => {
                const time = parseFloat(e.target.value);
                setCurrentTime(time);
                const audio = document.getElementById('global-audio') as HTMLAudioElement;
                if (audio) audio.currentTime = time;
              }}
              style={{
                flex: 1,
                appearance: 'none',
                height: '1px',
                background: '#ddd',
                outline: 'none',
                cursor: 'pointer'
              }}
              className="player-slider"
            />
            <div style={{ fontSize: '0.8rem', color: '#111', minWidth: '40px', fontWeight: 600, textAlign: 'right' }}>
              {formatTime(duration)}
            </div>
          </div>

          <audio 
            id="global-audio"
            key={activeTab}
            src={`/${activeTab.replace('-', '')}_audio.m4a`}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => { setIsPlaying(false); setCurrentTime(0); }}
            autoPlay={false}
            style={{ display: 'none' }}
          />
        </div>
      )}

      {modalType && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000
        }}>
          <div style={{
            background: 'white', padding: '3rem', borderRadius: '2rem',
            width: '95%', maxWidth: '800px', border: '1px solid var(--border-color)',
            position: 'relative', textAlign: 'center', boxShadow: '0 30px 60px rgba(0,0,0,0.1)'
          }} className="scale-in">
            <button onClick={() => setModalType(null)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <X size={28} />
            </button>
            <h3 style={{ marginBottom: '2rem' }}>Odtwarzanie: {currentModule.title}</h3>
            
            <video key={activeTab} controls autoPlay style={{ width: '100%', borderRadius: '1.5rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
              <source src={`/${activeTab.replace('-', '')}_video.mp4`} type="video/mp4" />
            </video>
          </div>
        </div>
      )}

      <style>{`
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .btn-disabled { background: #F1F3F4; cursor: not-allowed; color: #9AA0A6; padding: 0.75rem 1.5rem; border-radius: 2rem; border: none; font-weight: 600; }
        .app-container { height: 100vh; overflow: hidden; display: flex; }
        .sidebar { width: 280px; height: 100vh; background: #fafafa; border-right: 1px solid #eee; padding: 2rem 1.5rem; }
        .main-content { flex: 1; height: 100vh; overflow-y: auto; padding: 2.5rem 4rem; background: white; }
        .module-list { list-style: none; padding: 0; }
        .module-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.85rem 1rem; border-radius: 12px; cursor: pointer; color: #444; font-weight: 500; margin-bottom: 0.25rem; }
        .module-item.active { background: #eef4ff; color: #4285F4; }
        
        .player-slider::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          background: white;
          border: 1px solid #111;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 1px 4px rgba(0,0,0,0.2);
          margin-top: -6.5px;
        }
        
        .player-bar-animation {
          animation: slideUp 0.6s cubic-bezier(0.165, 0.84, 0.44, 1);
        }
        
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default App;
