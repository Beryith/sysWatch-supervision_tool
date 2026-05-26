import { useState, useEffect, useCallback } from "react";

const STATUS = { OK: "OK", WARN: "WARN", CRIT: "CRIT" };
const statusColor = { OK: "#00e5a0", WARN: "#f5c518", CRIT: "#ff3d5a" };
const statusBg    = { OK: "#00e5a020", WARN: "#f5c51820", CRIT: "#ff3d5a20" };
const statusLabel = { OK: "✔ OK", WARN: "⚠ WARN", CRIT: "✖ CRIT" };

function cpuStatus(v)  { return v > 90 ? STATUS.CRIT : v > 75 ? STATUS.WARN : STATUS.OK; }
function ramStatus(v)  { return v > 90 ? STATUS.CRIT : v > 80 ? STATUS.WARN : STATUS.OK; }
function diskStatus(v) { return v > 95 ? STATUS.CRIT : v > 85 ? STATUS.WARN : STATUS.OK; }
function svcStatus(up) { return up ? STATUS.OK : STATUS.CRIT; }

function Gauge({ value, label, status }) {
    const pct = Math.round(value || 0);
    const color = statusColor[status];
    return (
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
            <svg width="90" height="90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="38" fill="none" stroke="#1a1a2e" strokeWidth="8"/>
                <circle cx="45" cy="45" r="38" fill="none" stroke={color} strokeWidth="8"
                        strokeDasharray={`${(pct/100)*238} 238`} strokeLinecap="round"
                        transform="rotate(-90 45 45)"
                        style={{ transition:"stroke-dasharray 0.6s ease" }}/>
                <text x="45" y="49" textAnchor="middle" fill={color}
                      style={{ fontFamily:"monospace", fontSize:16, fontWeight:700 }}>
                    {pct}%
                </text>
            </svg>
            <span style={{ color:"#8888aa", fontSize:11, letterSpacing:1, textTransform:"uppercase" }}>{label}</span>
        </div>
    );
}

function Sparkline({ history, color }) {
    if (!history || history.length < 2) return null;
    const W = 120, H = 32;
    const max = Math.max(...history, 1);
    const pts = history.map((v, i) =>
        `${(i/(history.length-1))*W},${H-(v/max)*H}`
    ).join(" ");
    return (
        <svg width={W} height={H}>
            <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" opacity="0.7"/>
        </svg>
    );
}

function AlertBadge({ alert, onDismiss }) {
    const c = statusColor[alert.level];
    return (
        <div style={{
            display:"flex", gap:10, alignItems:"flex-start",
            background:statusBg[alert.level], border:`1px solid ${c}30`,
            borderLeft:`3px solid ${c}`, borderRadius:6,
            padding:"8px 12px", marginBottom:6,
        }}>
            <span style={{ color:c }}>{alert.level==="CRIT" ? "🔴" : "🟡"}</span>
            <div style={{ flex:1 }}>
                <div style={{ color:"#e0e0f0", fontSize:13, fontWeight:600 }}>{alert.host}</div>
                <div style={{ color:"#9090b0", fontSize:12 }}>{alert.msg}</div>
                <div style={{ color:"#55556a", fontSize:10, marginTop:2 }}>{alert.time}</div>
            </div>
            <button onClick={() => onDismiss(alert.id)}
                    style={{ background:"none", border:"none", color:"#55556a", cursor:"pointer" }}>✕</button>
        </div>
    );
}

function MachineCard({ machine, metrics, histCpu, histRam }) {
    if (!metrics) return (
        <div style={{ background:"#0e0e20", border:"1px solid #2a2a45", borderRadius:12, padding:18 }}>
            <div style={{ color:"#44446a" }}>⏳ En attente de données... ({machine.name})</div>
            <div style={{ color:"#333355", fontSize:11, marginTop:4 }}>
                Vérifie que l'agent tourne sur {machine.ip}:3001
            </div>
        </div>
    );

    const worstStatus = [
        cpuStatus(metrics.cpu), ramStatus(metrics.ram), diskStatus(metrics.disk),
        ...(metrics.services||[]).map(s => svcStatus(s.up))
    ].includes(STATUS.CRIT) ? STATUS.CRIT
        : [cpuStatus(metrics.cpu), ramStatus(metrics.ram)].includes(STATUS.WARN)
            ? STATUS.WARN : STATUS.OK;

    return (
        <div style={{
            background:"#0e0e20", border:`1px solid ${statusColor[worstStatus]}50`,
            borderRadius:12, padding:18,
            boxShadow:`0 0 18px ${statusColor[worstStatus]}15`,
        }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <span style={{ fontSize:22 }}>{machine.icon}</span>
                    <div>
                        <div style={{ color:"#e0e0f5", fontWeight:700, fontSize:14 }}>{machine.name}</div>
                        <div style={{ color:"#55557a", fontSize:11 }}>{machine.ip} · {metrics.hostname||""}</div>
                    </div>
                </div>
                <div style={{
                    background:statusBg[worstStatus], color:statusColor[worstStatus],
                    border:`1px solid ${statusColor[worstStatus]}50`,
                    borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:700
                }}>{statusLabel[worstStatus]}</div>
            </div>

            <div style={{ display:"flex", justifyContent:"space-around", marginBottom:12 }}>
                <Gauge value={metrics.cpu}  label="CPU"  status={cpuStatus(metrics.cpu)} />
                <Gauge value={metrics.ram}  label="RAM"  status={ramStatus(metrics.ram)} />
                <Gauge value={metrics.disk} label="DISK" status={diskStatus(metrics.disk)} />
            </div>

            <div style={{ display:"flex", gap:20, marginBottom:14 }}>
                <div>
                    <div style={{ color:"#55556a", fontSize:10, marginBottom:2 }}>CPU trend</div>
                    <Sparkline history={histCpu} color={statusColor[cpuStatus(metrics.cpu)]} />
                </div>
                <div>
                    <div style={{ color:"#55556a", fontSize:10, marginBottom:2 }}>RAM trend</div>
                    <Sparkline history={histRam} color={statusColor[ramStatus(metrics.ram)]} />
                </div>
            </div>

            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {(metrics.services||[]).map(s => (
                    <div key={s.name} style={{
                        display:"flex", alignItems:"center", gap:5,
                        background:svcStatus(s.up)==="OK" ? "#00e5a010" : "#ff3d5a10",
                        border:`1px solid ${svcStatus(s.up)==="OK" ? "#00e5a030" : "#ff3d5a30"}`,
                        borderRadius:6, padding:"4px 8px", fontSize:11,
                    }}>
            <span style={{ color:svcStatus(s.up)==="OK" ? "#00e5a0" : "#ff3d5a" }}>
              {s.up ? "●" : "○"}
            </span>
                        <span style={{ color:"#c0c0e0" }}>{s.name}</span>
                    </div>
                ))}
            </div>

            <div style={{ marginTop:10, color:"#55556a", fontSize:10 }}>
                UPTIME: <span style={{ color:"#7070a0" }}>{metrics.uptime||"?"}</span>
                {metrics.load && <span style={{ marginLeft:12 }}>LOAD: <span style={{ color:"#7070a0" }}>{metrics.load}</span></span>}
            </div>
        </div>
    );
}

// ── Config des machines (à adapter avec les vraies IPs) ────────────────────
const MACHINES = [
    { id:"ubuntu-01", name:"Ubuntu-VM-01", ip:"192.168.56.4", icon:"🐧" },
    // { id:"windows-01", name:"Windows-VM-01", ip:"192.168.56.102", icon:"🪟" },
    // Décommente la ligne Windows quand tu auras une VM Windows
];

export default function App() {
    const [metricsMap, setMetrics] = useState({});
    const [histMap, setHist]       = useState({});
    const [alerts, setAlerts]      = useState([]);
    const [alertId, setAlertId]    = useState(0);
    const [paused, setPaused]      = useState(false);
    const [tab, setTab]            = useState("dashboard");
    const [lastUpdate, setLastUpdate] = useState(null);
    const [error, setError]        = useState(null);

    const fetchMetrics = useCallback(async () => {
        try {
            const res = await fetch("http://localhost:4000/api/metrics");
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            const now = new Date().toLocaleTimeString();
            const newMetrics = {};
            const newAlerts = [];
            let aId = alertId;

            setHist(prev => {
                const next = { ...prev };
                data.forEach(m => {
                    if (!m.metrics || !m.metrics.online) return;
                    newMetrics[m.id] = m.metrics;
                    const pc = (prev[m.id]?.cpu  || []);
                    const pr = (prev[m.id]?.ram  || []);
                    next[m.id] = {
                        cpu: [...pc.slice(-19), m.metrics.cpu],
                        ram: [...pr.slice(-19), m.metrics.ram],
                    };
                    if (cpuStatus(m.metrics.cpu) === STATUS.CRIT)
                        newAlerts.push({ id:aId++, level:STATUS.CRIT, host:m.name, msg:`CPU critique: ${Math.round(m.metrics.cpu)}%`, time:now });
                    else if (cpuStatus(m.metrics.cpu) === STATUS.WARN)
                        newAlerts.push({ id:aId++, level:STATUS.WARN, host:m.name, msg:`CPU élevé: ${Math.round(m.metrics.cpu)}%`, time:now });
                    if (ramStatus(m.metrics.ram) === STATUS.CRIT)
                        newAlerts.push({ id:aId++, level:STATUS.CRIT, host:m.name, msg:`RAM saturée: ${Math.round(m.metrics.ram)}%`, time:now });
                    (m.metrics.services||[]).forEach(s => {
                        if (!s.up) newAlerts.push({ id:aId++, level:STATUS.CRIT, host:m.name, msg:`Service DOWN: ${s.name}`, time:now });
                    });
                });
                return next;
            });

            setMetrics(newMetrics);
            if (newAlerts.length) {
                setAlerts(prev => [...newAlerts, ...prev].slice(0, 50));
                setAlertId(aId);
            }
            setLastUpdate(now);
            setError(null);
        } catch(err) {
            setError("❌ Backend inaccessible — Lance : node server.js dans le dossier backend/");
        }
    }, [alertId]);

    useEffect(() => {
        if (paused) return;
        fetchMetrics();
        const id = setInterval(fetchMetrics, 3000);
        return () => clearInterval(id);
    }, [paused, fetchMetrics]);

    const dismissAlert = id => setAlerts(prev => prev.filter(a => a.id !== id));
    const allOk = Object.keys(metricsMap).length > 0 && Object.values(metricsMap).every(m =>
        cpuStatus(m.cpu)===STATUS.OK && ramStatus(m.ram)===STATUS.OK && (m.services||[]).every(s=>s.up)
    );

    return (
        <div style={{ minHeight:"100vh", background:"#07071a", fontFamily:"'Courier New', monospace", color:"#c0c0e0" }}>
            <div style={{ background:"#0a0a20", borderBottom:"1px solid #1e1e38", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 24px" }}>
                <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                    <div style={{ width:10, height:10, borderRadius:"50%", background:error?"#ff3d5a":allOk?"#00e5a0":"#f5c518", boxShadow:`0 0 8px ${error?"#ff3d5a":allOk?"#00e5a0":"#f5c518"}` }}/>
                    <span style={{ fontSize:20, fontWeight:700, letterSpacing:3, color:"#e0e0ff" }}>
            SysWatch <span style={{ color:"#4444aa", fontSize:13, fontWeight:300 }}>v1.0</span>
          </span>
                </div>
                <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                    {lastUpdate && <span style={{ color:"#33334a", fontSize:11 }}>Mise à jour: {lastUpdate}</span>}
                    <button onClick={() => setPaused(p=>!p)} style={{
                        background:paused?"#f5c51820":"#00e5a015", border:`1px solid ${paused?"#f5c518":"#00e5a0"}`,
                        color:paused?"#f5c518":"#00e5a0", borderRadius:6, padding:"4px 12px", cursor:"pointer", fontSize:11,
                    }}>{paused ? "▶ REPRENDRE" : "⏸ PAUSE"}</button>
                </div>
            </div>

            {error && (
                <div style={{ background:"#ff3d5a15", border:"1px solid #ff3d5a30", margin:"12px 24px", borderRadius:8, padding:"10px 16px", color:"#ff8080", fontSize:12 }}>
                    {error}
                </div>
            )}

            <div style={{ background:"#09091e", borderBottom:"1px solid #1a1a30", display:"flex", padding:"0 24px", gap:2 }}>
                {[{ key:"dashboard", label:"📊 Tableau de bord" },{ key:"alerts", label:`🔔 Alertes${alerts.length?` (${alerts.length})`:""}`},{ key:"archi", label:"🗺 Architecture"}].map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)} style={{
                        background:"none", border:"none", cursor:"pointer",
                        color:tab===t.key?"#e0e0ff":"#44445a",
                        borderBottom:tab===t.key?"2px solid #5555ff":"2px solid transparent",
                        padding:"12px 16px", fontSize:12, letterSpacing:1,
                    }}>{t.label}</button>
                ))}
            </div>

            <div style={{ padding:24, maxWidth:1100, margin:"0 auto" }}>
                {tab === "dashboard" && (
                    <>
                        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:24 }}>
                            {[
                                { label:"Hôtes surveillés", value:MACHINES.length },
                                { label:"Alertes actives", value:alerts.length, warn:alerts.length>0 },
                                { label:"Statut global", value:error?"OFFLINE":allOk?"✔ OK":"⚠ INCIDENTS", warn:!!error||!allOk },
                            ].map(s => (
                                <div key={s.label} style={{ background:s.warn?"#ff3d5a0a":"#0e0e20", border:`1px solid ${s.warn?"#ff3d5a30":"#1e1e35"}`, borderRadius:10, padding:"14px 18px" }}>
                                    <div style={{ color:"#44446a", fontSize:10, letterSpacing:2, textTransform:"uppercase", marginBottom:4 }}>{s.label}</div>
                                    <div style={{ color:s.warn?"#ff3d5a":"#00e5a0", fontSize:26, fontWeight:700 }}>{s.value}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(420px,1fr))", gap:16 }}>
                            {MACHINES.map(m => (
                                <MachineCard key={m.id} machine={m} metrics={metricsMap[m.id]}
                                             histCpu={histMap[m.id]?.cpu||[]} histRam={histMap[m.id]?.ram||[]} />
                            ))}
                        </div>
                    </>
                )}
                {tab === "alerts" && (
                    <div>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
                            <div style={{ color:"#44446a", fontSize:10, letterSpacing:2 }}>JOURNAL — {alerts.length} entrée(s)</div>
                            <button onClick={() => setAlerts([])} style={{ background:"none", border:"1px solid #2a2a45", color:"#55556a", borderRadius:6, padding:"4px 12px", cursor:"pointer", fontSize:11 }}>Tout effacer</button>
                        </div>
                        {alerts.length===0
                            ? <div style={{ color:"#2a2a45", textAlign:"center", padding:60 }}>✔ Aucune alerte active</div>
                            : alerts.map(a => <AlertBadge key={a.id} alert={a} onDismiss={dismissAlert}/>)}
                    </div>
                )}
                {tab === "archi" && (
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:0 }}>
                        <div style={{ background:"#1a1a35", border:"1px solid #5555ff", borderRadius:10, padding:"12px 40px", color:"#a0a0ff", fontWeight:700, fontSize:16, letterSpacing:2 }}>📡 SysWatch — Logiciel de Supervision</div>
                        <div style={{ width:1, height:30, background:"#2a2a55" }}/>
                        <div style={{ background:"#12122a", border:"1px solid #3333aa", borderRadius:10, padding:"10px 32px", color:"#7070cc", fontSize:14 }}>⚙ Backend Node.js (localhost:4000)</div>
                        <div style={{ display:"flex", gap:60, marginTop:0 }}>
                            {MACHINES.map(m => (
                                <div key={m.id} style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
                                    <div style={{ width:1, height:32, background:"#2a2a55" }}/>
                                    <div style={{ background:"#0e1e1a", border:"1px solid #00e5a040", borderRadius:10, padding:"12px 20px", minWidth:160 }}>
                                        <div style={{ color:"#00e5a0", fontWeight:700, fontSize:14, marginBottom:6 }}>{m.icon} {m.name}</div>
                                        <div style={{ color:"#336655", fontSize:11 }}>IP: {m.ip}</div>
                                        <div style={{ color:"#336655", fontSize:11 }}>Agent port: 3001</div>
                                        <div style={{ color:"#224433", fontSize:10, marginTop:6, borderTop:"1px solid #112233", paddingTop:4 }}>
                                            {metricsMap[m.id] ? `CPU: ${Math.round(metricsMap[m.id].cpu)}% · RAM: ${Math.round(metricsMap[m.id].ram)}%` : "En attente..."}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop:32, background:"#0a0a18", border:"1px solid #1a1a30", borderRadius:10, padding:18, maxWidth:400, width:"100%" }}>
                            <div style={{ color:"#44446a", fontSize:10, letterSpacing:2, marginBottom:10 }}>SEUILS D'ALERTE</div>
                            {[{c:"#00e5a0",l:"OK",d:"CPU<75%, RAM<80%, Services UP"},{c:"#f5c518",l:"WARN",d:"CPU>75%, RAM>80%"},{c:"#ff3d5a",l:"CRIT",d:"CPU>90%, RAM>90%, Service DOWN"}].map(x=>(
                                <div key={x.l} style={{ display:"flex", gap:10, alignItems:"center", marginBottom:8 }}>
                                    <div style={{ width:10, height:10, borderRadius:"50%", background:x.c }}/>
                                    <span style={{ color:x.c, fontSize:11, fontWeight:700, width:32 }}>{x.l}</span>
                                    <span style={{ color:"#44446a", fontSize:11 }}>{x.d}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}