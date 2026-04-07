# TransitMind 🚍

Real-time TTC transit delay prediction and visualization for Toronto, powered by machine learning and high-performance geospatial rendering.

## 🚀 Overview

TransitMind combines real-time GTFS-RT data from the TTC with historical delay datasets from the Toronto Open Data Portal to provide users with accurate arrival predictions and live vehicle tracking. Built with a focus on high performance and a premium "Kinetic Pulse" design aesthetic.

### Key Features
- **Real-time Tracking**: Live vehicle positions on an OpenStreetMap (CartoDB Dark Matter) base.
- **Delay Prediction**: ML-backed delay forecasts using LightGBM and historical TTC delay trends.
- **High Performance**: FASTApi backend with Redis caching and single-thread map marker animations (60FPS).
- **Resilient Design**: Local MMKV caching for offline persistence and backend circuit breakers for feed stability.
- **Kinetic Pulse UI**: A premium, glassmorphic dark-mode interface designed for high-end mobile experiences.

---

## 🏗️ Technical Stack

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Data Layers**: SQLite (Static GTFS), Redis (Real-time Caching)
- **ML Engine**: LightGBM, Scikit-learn, Pandas
- **Background Worker**: APScheduler for periodic GTFS-RT polling

### Frontend
- **Framework**: React Native (Expo)
- **Maps**: React Native Maps with OpenStreetMap/CartoDB tiles
- **Animations**: React Native Reanimated
- **Storage**: React Native MMKV for high-speed local persistence

---

## 🛠️ Project Structure

```bash
├── src/backend         # FastAPI application, ML models, and data ingestion
│   ├── data/           # SQLite databases and cached GTFS files
│   ├── ml/             # Training scripts and model inference logic
│   ├── services/       # GTFS polling, circuit breakers, and schedulers
│   └── routers/        # API endpoints (Restful)
├── src/frontend        # React Native / Expo application
│   ├── components/     # Reusable UI components (Kinetic Pulse system)
│   ├── hooks/          # Custom hooks (Live vehicle polling, terminal)
│   └── services/       # API clients and local persistence
├── docker-compose.yml  # Orchestration for API and Redis
└── requirements.txt    # Python dependencies
```

---

## 🚦 Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js & npm (for Frontend)
- Python 3.11+ (for local Backend dev)

### 1. Launch the Backend
```bash
# From the project root
docker-compose up --build
```
The API will be available at `http://localhost:8000`.

### 2. Launch the Frontend
```bash
cd src/frontend
npm install
npx expo start
```

---

## 📊 Analytics & ML Data
TransitMind uses historical delay data since 2025 for Bus, Subway, Streetcar, and LRT routes. The ingestion service automatically fetches these from the Toronto Open Data CKAN API to retrain models periodically.

---

## ⚖️ License
MIT License - See the Toronto Open Data license for data usage terms.
