import React, { useState, useEffect, useRef } from 'react';
import './index.css';

const installersList = [
  { id: "2", label: "7-Zip" },
  { id: "3", label: "Battle.net" },
  { id: "4", label: "Discord" },
  { id: "5", label: "Electronic Arts" },
  { id: "6", label: "Epic Games" },
  { id: "7", label: "Escape From Tarkov" },
  { id: "8", label: "GOG launcher" },
  { id: "9", label: "Google Chrome" },
  { id: "10", label: "League Of Legends" },
  { id: "11", label: "Notepad ++" },
  { id: "12", label: "OBS Studio" },
  { id: "13", label: "Roblox" },
  { id: "14", label: "Rockstar Games" },
  { id: "15", label: "Steam" },
  { id: "16", label: "Ubisoft Connect" },
  { id: "17", label: "Valorant" }
];

const gameImages = {
  "ARC Raiders": "https://image.api.playstation.com/vulcan/ap/rnd/202410/2405/21a16b9d6ca3fa4e1eb3089d7132efbcce0b48db42187b8d.png",
  "Battlefield": "https://image.api.playstation.com/vulcan/ap/rnd/202106/0115/1r2dlsxM6OosLpxWb6N53wRj.png",
  "Call of Duty": "https://image.api.playstation.com/vulcan/ap/rnd/202306/2400/98ef2e53ccfa8004fce5112ea1bc7f0adca6ce2d56aefe77.png",
  "Counter Strike 2": "https://cdn.akamai.steamstatic.com/steam/apps/730/capsule_616x353.jpg",
  "Delta Force": "https://cdn.akamai.steamstatic.com/steam/apps/2507950/capsule_616x353.jpg",
  "Frag Punk": "https://cdn.akamai.steamstatic.com/steam/apps/2943650/capsule_616x353.jpg",
  "Marvel Rivals": "https://cdn.akamai.steamstatic.com/steam/apps/2767030/capsule_616x353.jpg",
  "PUBG BATTLEGROUNDS": "https://cdn.akamai.steamstatic.com/steam/apps/578080/capsule_616x353.jpg",
  "STAR WARS Battlefront": "https://image.api.playstation.com/vulcan/img/rnd/202011/0403/yE6ZkE3D0GAT42r6fXjHlP0O.png",
  "Splitgate": "https://cdn.akamai.steamstatic.com/steam/apps/677620/capsule_616x353.jpg",
  "The Finals": "https://cdn.akamai.steamstatic.com/steam/apps/2073850/capsule_616x353.jpg"
};

const categoryIcons = {
  "1 Check": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>,
  "2 Refresh": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>,
  "3 Setup": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>,
  "4 Installers": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  "5 Graphics": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
  "6 Windows": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><rect x="3" y="3" width="8" height="8" /><rect x="13" y="3" width="8" height="8" /><rect x="3" y="13" width="8" height="8" /><rect x="13" y="13" width="8" height="8" /></svg>,
  "7 Hardware": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2" /><rect x="9" y="9" width="6" height="6" /><line x1="9" y1="1" x2="9" y2="4" /><line x1="15" y1="1" x2="15" y2="4" /><line x1="9" y1="20" x2="9" y2="23" /><line x1="15" y1="20" x2="15" y2="23" /><line x1="20" y1="9" x2="23" y2="9" /><line x1="20" y1="14" x2="23" y2="14" /><line x1="1" y1="9" x2="4" y2="9" /><line x1="1" y1="14" x2="4" y2="14" /></svg>,
  "8 Advanced": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>,
  "9 Games": <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 12h4" /><path d="M8 10v4" /><circle cx="15" cy="13" r="1" /><circle cx="18" cy="11" r="1" /></svg>
};

const App = () => {
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [runningScript, setRunningScript] = useState(null);
  const [progress, setProgress] = useState(0);

  const outputRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom of terminal
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [logs, terminalOpen]);

  useEffect(() => {
    // Load scripts using IPC
    const loadData = async () => {
      try {
        if (window.electronAPI) {
          const data = await window.electronAPI.getScripts();
          setCategories(data);
          if (data.length > 0) setActiveCategory(data[0]);
        }
      } catch (err) {
        console.error("Failed to load scripts:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();

    if (window.electronAPI) {
      window.electronAPI.onScriptOutput((output) => {
        // Extract progress percentage from powershell
        const match = output.match(/(\d{1,3}(?:\.\d+)?)\s*%/);
        if (match) {
          setProgress(Math.round(parseFloat(match[1])));
        }

        // Avoid adding rapid Write-Progress lines to the log output
        if (!match && !output.includes('\r')) {
          setLogs(prev => [...prev, output]);
        }
      });
    }

    return () => {
      if (window.electronAPI) {
        window.electronAPI.offScriptOutput();
      }
    }
  }, []);
  const [selectedInstaller, setSelectedInstaller] = useState("2");

  const runScript = async (scriptPath, scriptName, injectedInput) => {
    if (activeCategory?.category !== '4 Installers') {
      setTerminalOpen(true);
    }
    setLogs([`> Starting: ${scriptName}...\n`]);
    setRunningScript(scriptName);
    setProgress(0);

    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.runScript(scriptPath, injectedInput || "1");
        setLogs(prev => [...prev, result]);
      } else {
        setTimeout(() => setLogs(prev => [...prev, "\n[Web Mock] Simulated success for " + scriptName]), 1000);
      }
    } catch (err) {
      setLogs(prev => [...prev, `\n[ERROR]: ${err}`]);
    } finally {
      setRunningScript(null);
    }
  };

  const getLogClass = (line) => {
    const lower = line.toLowerCase();
    if (lower.includes('error') || lower.includes('failed')) return 'error';
    if (lower.includes('success') || lower.includes('done')) return 'success';
    if (line.startsWith('>')) return 'info';
    return '';
  };

  return (
    <>
      <div className="titlebar-drag">Windows Optimizer Pro</div>
      <div className="app-container">

        <aside className="sidebar">
          <div className="app-logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5"></path>
            </svg>
            Wind<span>Hone</span>
          </div>

          <nav className="nav-menu">
            {loading ? (
              <div className="nav-item">Loading Modules...</div>
            ) : categories.map((cat, idx) => (
              <div
                key={idx}
                className={`nav-item ${activeCategory?.category === cat.category ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {categoryIcons[cat.category]}
                {cat.category.replace(/^\d+\s/, '').toUpperCase()}
              </div>
            ))}
          </nav>
        </aside>

        <main className="main-content">
          <header className="header">
            <h1>{activeCategory ? activeCategory.category.replace(/^\d+\s/, '') : 'Dashboard'}</h1>
            <p>Select a script below to cleanly optimize your system performance.</p>
          </header>

          <div className="content-area">
            {loading && (
              <div className="loader-container">
                <div className="spinner"></div>
                Scanning...
              </div>
            )}

            {!loading && activeCategory?.scripts.map((script, i) => {
              const isInstallerList = script.name === "1 Installers";
              const isGame = script.isGame;

              const gameBgStyle = isGame && gameImages[script.name] ? {
                backgroundImage: `linear-gradient(to top, rgba(18, 22, 33, 0.95) 10%, rgba(18, 22, 33, 0.2)), url('${gameImages[script.name]}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              } : {};

              return (
                <div className="script-card" key={i} style={gameBgStyle}>
                  <div className="card-title" style={isGame ? { textShadow: '0 2px 10px rgba(0,0,0,1)', zIndex: 2, position: 'relative' } : {}}>{script.name.replace(/^\d+\s/, '')}</div>

                  {isInstallerList && (
                    <select
                      className="installer-select"
                      value={selectedInstaller}
                      onChange={e => setSelectedInstaller(e.target.value)}
                    >
                      {installersList.map(opt => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                  )}

                  <button
                    className="run-btn"
                    onClick={() => runScript(script.path, script.name, isInstallerList ? selectedInstaller : "1")}
                    disabled={runningScript === script.name}
                    style={runningScript === script.name ? { opacity: 1, cursor: 'not-allowed', color: 'transparent', pointerEvents: 'none' } : {}}
                  >
                    {runningScript === script.name &&
                      (activeCategory?.category === '4 Installers' && progress > 0 ? (
                        <div className="progress-wrapper">
                          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                          <div className="progress-text">Downloading... {progress}%</div>
                        </div>
                      ) : (
                        <div className="progress-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
                          <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: 'var(--accent-primary)', borderRightColor: 'var(--accent-primary)' }}></div>
                          <div className="progress-text" style={{ marginLeft: '10px', color: 'var(--text-primary)', fontWeight: '700' }}>Installing...</div>
                        </div>
                      ))
                    }
                    {runningScript !== script.name && <>Run Boost</>}
                  </button>
                </div>
              )
            })}
          </div>
        </main>

        <div className={`terminal-panel ${terminalOpen ? 'open' : ''}`}>
          <div className="terminal-header">
            <div className="terminal-title">TERMINAL - {runningScript || 'IDLE'}</div>
            <div className="terminal-actions">
              <button style={{ marginRight: '8px' }} onClick={() => setLogs([])}>Clear</button>
              <button onClick={() => setTerminalOpen(false)}>Close</button>
            </div>
          </div>
          <div className="terminal-output" ref={outputRef}>
            {logs.length === 0 && <div className="log-line info">Waiting for instructions...</div>}
            {logs.map((log, i) => (
              <span key={i} className={`log-line ${getLogClass(log)}`}>{log}</span>
            ))}
          </div>
        </div>

      </div>
    </>
  );
};

export default App;
