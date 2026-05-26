// server.js — Backend de supervision SysWatch
const express = require('express');
const cors    = require('cors');
const http    = require('http');
const app     = express();

app.use(cors());
app.use(express.json());

// ─── MACHINES À SURVEILLER ──────────────────────────────────────────────────
// ⚠️  Mets ici les vraies IPs de tes VMs (tu les trouveras à l'étape C)
const MACHINES = [
    {
        id:        "ubuntu-01",
        name:      "Ubuntu-VM-01",
        ip:        "192.168.56.4",   // ← à modifier avec l'IP réelle de la VM
        icon:      "🐧",
        agentPort: 3001,
    },
    // VM Windows :
    // {
    //   id: "windows-01", name: "Windows-VM-01",
    //   ip: "192.168.56.102", icon: "🪟", agentPort: 3001,
    // },
];

// ─── FONCTION : requête HTTP vers un agent ───────────────────────────────────
function fetchAgent(ip, port) {
    return new Promise((resolve) => {
        const options = { hostname: ip, port: port, path: '/metrics', timeout: 4000 };
        const req = http.get(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try { resolve({ online: true, ...JSON.parse(data) }); }
                catch { resolve({ online: false, error: 'JSON invalide' }); }
            });
        });
        req.on('error',   () => resolve({ online: false, error: 'Connexion refusée' }));
        req.on('timeout', () => { req.destroy(); resolve({ online: false, error: 'Timeout' }); });
    });
}

// ─── ROUTE : toutes les métriques ────────────────────────────────────────────
app.get('/api/metrics', async (req, res) => {
    const results = await Promise.all(
        MACHINES.map(async (m) => {
            const metrics = await fetchAgent(m.ip, m.agentPort);
            console.log(`[${new Date().toLocaleTimeString()}] ${m.name} → ${metrics.online ? 'OK' : 'OFFLINE: ' + metrics.error}`);
            return { ...m, metrics };
        })
    );
    res.json(results);
});

// ─── ROUTE : liste des machines ───────────────────────────────────────────────
app.get('/api/machines', (req, res) => res.json(MACHINES));

// ─── ROUTE : santé du backend ─────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

app.listen(4000, () => {
    console.log('╔════════════════════════════════════╗');
    console.log('║  ✅ Backend SysWatch démarré       ║');
    console.log('║  http://localhost:4000/api/metrics ║');
    console.log('╚════════════════════════════════════╝');
    console.log(`\n📡 Machines configurées : ${MACHINES.map(m=>m.name).join(', ')}`);
    console.log('⏳ Attente des connexions...\n');
});