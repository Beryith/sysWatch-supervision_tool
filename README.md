# 🖥️ SysWatch – Supervision Tool

## 📌 Description
**SysWatch** is a **Node.js-based supervision tool** designed to **collect, analyze, and transmit system metrics** (CPU, memory, disk, network) to a central server.  
It simplifies **real-time monitoring** and **system administration** with a lightweight **agent-server architecture**.

---

## ⚙️ Key Features
- **Metrics collection**: CPU, RAM, disk space, network connectivity.  
- **Lightweight agent**: runs on any machine with Node.js.  
- **Server communication**: data transmission via standard protocols (HTTP/SNMP depending on configuration).  
- **Real-time monitoring**: continuous tracking of system health.  
- **Extensibility**: easy to add new monitoring modules.

---

## 🏗️ Architecture
The project follows a **client-server architecture**:
- **Agent (`agent.js`)**: collects metrics and sends them to the server.  
- **Server (Express/Node.js)**: receives, stores, and analyzes data.  
- **Client (console or interface)**: displays results and alerts.

---

## 📂 Project Structure
| File/Folder | Role |
|-------------|------|
| **agent.js** | Main code for the monitoring agent |
| **package.json** | Project dependencies and configuration |
| **package-lock.json** | Locked versions of modules |
| **node_modules** | Libraries installed via npm |

---

## 🚀 Installation & Usage
### Requirements
- **Node.js** ≥ 16.x  
- npm installed

### Steps
```bash
# Clone the repository
git clone https://github.com/Beryith/syswatch-supervision_tool.git
cd syswatch-supervision_tool

# Install dependencies
npm install

# Run the agent
node agent.js
```

---

## 🔗 Supported Protocols
- **HTTP/HTTPS**: simple and fast communication with the server.  
- **SNMP (optional)**: standardized network supervision.  

---

## 🛠️ Problem Solved
Manual system supervision is time-consuming and unreliable.  
**SysWatch** automates metric collection and transmission, enabling:
- **Quick anomaly detection**  
- **Centralized data analysis**  
- **Reduced manual interventions**

---

## 📌 Future Goals
- Add a web interface for visualization.  
- Integrate alerts (email, Slack, etc.).  
- Support multiple agents for distributed monitoring.  

