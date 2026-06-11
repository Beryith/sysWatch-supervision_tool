# 🖥️ SysWatch – Supervision Tool

## 📌 Description
**SysWatch** est un outil de supervision développé en **Node.js** permettant de **collecter, analyser et transmettre des métriques système** (CPU, mémoire, disque, réseau) vers un serveur central.  
Il est conçu pour faciliter le **monitoring en temps réel** et l’**administration système**, en offrant une architecture simple basée sur un **agent** et un **serveur**.

---

## ⚙️ Fonctionnalités principales
- **Collecte de métriques** : CPU, RAM, espace disque, connectivité réseau.  
- **Agent léger** : exécutable sur n’importe quelle machine avec Node.js.  
- **Communication serveur** : transmission des données via protocoles standards (HTTP/SNMP selon configuration).  
- **Supervision en temps réel** : suivi continu de l’état des systèmes.  
- **Extensibilité** : possibilité d’ajouter de nouveaux modules de monitoring.

---

## 🏗️ Architecture
Le projet repose sur une architecture **client-serveur** :
- **Agent (`agent.js`)** : collecte les métriques et les envoie au serveur.  
- **Serveur (Express/Node.js)** : reçoit, stocke et analyse les données.  
- **Client (console ou interface)** : visualise les résultats et alertes.

---

## 📂 Structure du projet
| Fichier/Dossier | Rôle |
|-----------------|------|
| **agent.js** | Code principal de l’agent de supervision |
| **package.json** | Dépendances et configuration du projet |
| **package-lock.json** | Versions figées des modules |
| **node_modules** | Librairies installées via npm |

---

## 🚀 Installation & Utilisation
### Prérequis
- **Node.js** ≥ 16.x  
- npm installé

### Étapes
```bash
# Cloner le dépôt
git clone https://github.com/Beryith/syswatch-supervision_tool.git
cd syswatch-supervision_tool

# Installer les dépendances
npm install

# Lancer l’agent
node agent.js
```

---

## 🔗 Protocoles inclus
- **HTTP/HTTPS** : communication simple et rapide avec le serveur.  
- **SNMP (optionnel)** : supervision réseau standardisée.  

---

## 🛠️ Problème résolu
La supervision manuelle des systèmes est chronophage et peu fiable.  
**SysWatch** automatise la collecte et la transmission des métriques, permettant :
- Une **détection rapide des anomalies**.  
- Une **centralisation des données** pour l’analyse.  
- Une **réduction des interventions manuelles**.

---

## 📌 Objectifs futurs
- Ajout d’une interface web pour la visualisation.  
- Intégration d’alertes (mail, Slack, etc.).  
- Support multi-agents pour supervision distribuée.  
