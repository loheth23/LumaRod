# LumaRoad Intelligence

Road Safety Hackathon 2027 ? Community road reporting for pedestrians and two-wheeler riders.

Sign in and open **Report Hazard** to choose a location, preview evidence and send a report. Use **My reports** for private history. A report may be unverified. An empty map cannot establish road safety.

## Local setup

See [Windows setup](API_SETUP.md), [test report](TEST_REPORT.md), [workflow](DEMO_GUIDE.md), [progress](PROGRESS.md) and [deployment](DEPLOYMENT.md). Use a disposable Supabase project for development. Install dependencies with npm.cmd ci and a Python virtual environment using backend/requirements.txt.

From the project root, run these in separate PowerShell terminals.

~~~powershell
python -m flask --app backend/wsgi:app run --port 5000
~~~

~~~powershell
npm.cmd run dev -- --port 5173 --strictPort
~~~

Frontend .env requires VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY and VITE_API_BASE_URL. Backend backend/.env requires SUPABASE_URL, SUPABASE_SECRET_KEY, DATABASE_URL, SUPABASE_STORAGE_BUCKET and ALLOWED_ORIGINS. Keep secrets server-side.

## Architecture

The React Router session gate verifies the Supabase user before mounting the workspace. React Leaflet loads OpenStreetMap tiles. Flask queries PostGIS by viewport and stores sanitized photos in private Supabase Storage. The public map exposes report text and coordinates. Private evidence requires reporter ownership or a database authority role.

The overview uses GET /api/dashboard/overview. Grouped feeds use /api/reports/feed/lighting, /flood, /hazards, /area and /dispatch under the same prefix. My reports uses /api/reports/my. GET /api/audit and POST /api/reports/{id}/review require an authority. Lists use zero-based page numbers with up to 100 results. Hazard areas show up to 50 cells of 0.01 degrees ranked by open reports. These cells are approximate geographic groups. Daily activity covers the latest 30 days with submissions in Asia/Kolkata.

For a fresh database review 001 then 002 in backend/migrations. For an existing P0 deployment review only 002_inspection_notes.sql before releasing the updated backend. It adds a nullable private note column to audit_logs. Keep email confirmation enabled and configure /auth/callback and /reset-password on the frontend origin. Keep Vercel rewrites enabled.

## Project vision (future scope, separate from current functionality)
![Road Safety](https://img.shields.io/badge/Project-Road%20Safety-1F6FEB?style=for-the-badge)
![AI](https://img.shields.io/badge/Domain-AI%20%7C%20Computer%20Vision-0A7B65?style=for-the-badge)
![Platform](https://img.shields.io/badge/Platform-Web%20Application-555555?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Under%20Development-orange?style=for-the-badge)

**Making roads more visible. Making journeys more informed. Making communities safer.**

---

## 📌 Overview

## 📌 Overview

**LumaRoad Intelligence** is a software-based road safety intelligence platform designed to identify, analyse, visualise and prioritise road hazards using artificial intelligence, computer vision, community reporting and geospatial analytics.

Poor night-time visibility, waterlogged roads, damaged infrastructure, obstructed pathways and insufficiently maintained road environments can increase risks for vulnerable road users.

LumaRoad aims to transform fragmented road hazard information into actionable intelligence, helping citizens identify reported hazards and enabling authorities to prioritise inspections and infrastructure improvements.

The platform focuses particularly on protecting:

- 🛵 Two-wheeler riders
- 🚶 Pedestrians
- 🚴 Cyclists
- 🏙️ Communities using roads with limited visibility or infrastructure issues

**Our vision:** Move from reactive road hazard reporting to proactive, data-driven road safety intelligence.

---

## 🎯 Problem Statement

Road safety challenges are not limited to vehicle collisions. Environmental and infrastructure conditions can also create dangerous situations.

Some major challenges include:

- Poorly illuminated roads and pedestrian crossings.
- Inadequate visibility in certain road environments.
- Waterlogging and flood-affected road sections.
- Damaged roads and obstructed pathways.
- Fragmented and unverified community hazard reports.
- Lack of consolidated geographical information for inspection prioritisation.
- Limited visibility into whether reported hazards have been resolved.

Existing reporting approaches often lack a unified system that combines visual evidence, location intelligence, temporal analysis and authority-oriented decision support.

LumaRoad aims to address this gap through a unified software platform.

---

## ✨ Core Features

### 1. 🌃 Night-Time Visibility Intelligence

Uses computer vision techniques to analyse submitted road images.

Potential analysis indicators include:

- Image brightness.
- Contrast levels.
- Dark-region estimation.
- Visibility-related visual obstructions.
- Image quality and assessment confidence.

The objective is to identify locations that may require further night-time inspection.

### 2. 🌊 Flood & Waterlogging Intelligence

Collects and analyses community-submitted information about waterlogged and flood-affected roads.

Planned capabilities:

- Flood and waterlogging reports.
- Image-based visual assessment.
- Geographical flood visualisation.
- Report timestamps and freshness indicators.
- Historical flood-report patterns.
- Weather-context integration.

Image analysis alone cannot determine water depth or road passability.

### 3. 📍 Geospatial Hazard Intelligence

Provides a map-based overview of reported road hazards.

Planned capabilities:

- GPS-based hazard reporting.
- Interactive hazard maps.
- Geographical clustering.
- High-priority inspection locations.
- Unresolved hazard visualisation.
- Historical and recent report comparison.

### 4. 👥 Community Hazard Reporting

Allows citizens to contribute road safety information.

Reports may include:

- Hazard category.
- GPS location.
- Description.
- Date and time.
- Supporting photographs.
- Verification information.
- Resolution status.

### 5. 🧠 Temporal & Vulnerability Analysis

Analyses hazard reports over time to identify recurring issues.

Indicators include:

- Report frequency.
- Report recency.
- Verification status.
- Repeated complaints.
- Unresolved hazards.
- Historical patterns.

### 6. 🛣️ Hazard-Aware Route Comparison

A planned feature to compare route conditions using available hazard information.

It aims to highlight:

- Recently reported hazards.
- Poorly illuminated reported sections.
- Waterlogging reports.
- Unresolved infrastructure issues.
- Areas with limited or outdated information.

The system provides decision-support information, not a guarantee that any route is safe.

### 7. 🏛️ Authority Decision-Support Dashboard

A dedicated interface for authorised personnel to review reported hazards.

Planned capabilities:

- Hazard statistics.
- Geographical hotspots.
- Inspection prioritisation.
- Report verification.
- Resolution tracking.
- Historical analytics.
- Data export.

### 8. 📩 Government Issue Escalation

A planned workflow for directing verified or review-ready complaints to relevant authorities.

Capabilities may include:

- Department categorisation.
- Complaint preparation.
- Official grievance-channel integration where available.
- Reference number storage.
- Complaint status tracking.

The platform will not claim that a complaint has been officially submitted unless a confirmed submission has occurred.

---

## 🏗️ System Architecture

LumaRoad follows a modular architecture separating the citizen-facing application, backend services, computer vision processing and geospatial intelligence.

```mermaid
flowchart TD
    A[Citizens and Authorities] --> B[React Web Application]

    B --> C[Flask REST API]

    C --> D[Authentication and Access Control]
    C --> E[Hazard Reporting Service]
    C --> F[Image Processing Service]
    C --> G[Geospatial Intelligence]
    C --> H[Analytics Engine]

    F --> I[OpenCV and Image Analysis]
    G --> J[PostGIS and Location Data]
    H --> K[Temporal Hazard Analysis]

    E --> L[(Supabase PostgreSQL)]
    D --> L
    I --> L
    J --> L
    K --> L

    L --> M[Authority Dashboard]
    L --> N[Citizen Hazard Map]
    L --> O[Route Comparison]
```

---

## 🧰 Technology Stack

| Component             | Technology             |
| --------------------- | ---------------------- |
| Frontend              | React 19               |
| Language              | TypeScript             |
| Build Tool            | Vite                   |
| Styling               | Modular CSS            |
| Backend               | Python Flask           |
| API                   | REST                   |
| Database              | PostgreSQL             |
| Geospatial Database   | PostGIS                |
| Authentication        | Supabase Auth          |
| Storage               | Supabase Storage       |
| Computer Vision       | OpenCV                 |
| Image Processing      | Pillow, NumPy          |
| Data Analysis         | Pandas                 |
| Geospatial Processing | GeoPandas, Shapely     |
| Maps                  | Leaflet, OpenStreetMap |
| Charts                | Recharts               |
| Icons                 | Lucide                 |
| Weather Context       | Open-Meteo             |
| Version Control       | Git and GitHub         |
| Frontend Deployment   | Vercel                 |
| Backend Deployment    | Render                 |

---

## 📂 Project Structure

The project is designed around a modular frontend and backend architecture.

```text
LumaRoad-Intelligence/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── maps/
│       ├── services/
│       ├── hooks/
│       ├── context/
│       └── utils/
│
├── server/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── ai/
│   │   ├── geospatial/
│   │   ├── analytics/
│   │   └── models/
│   │
│   └── tests/
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── docs/
│   ├── architecture.md
│   ├── ai-methodology.md
│   └── limitations.md
│
├── .gitignore
├── README.md
└── LICENSE
```

*This is the intended project structure. Individual directories and modules may be added as development progresses.*

---

## ⚙️ Getting Started

### Prerequisites

Install the following:

- Node.js and npm.
- Python 3.10 or later.
- Git.
- A Supabase account for database, authentication and storage services.

### 1. Clone the Repository

```bash
git clone https://github.com/loheth23/LumaRod.git
cd LumaRod
```

### 2. Frontend Setup

Navigate to the client directory:

```bash
cd client
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

### 3. Backend Setup

Open another terminal from the project root:

```bash
cd server
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies if a `requirements.txt` file is available:

```bash
pip install -r requirements.txt
```

Start the Flask server using the project's configured entry point.

For example, if the entry point is `run.py`:

```bash
python run.py
```

*Backend startup commands and dependencies should be updated to match the actual repository implementation.*

---

## 🔐 Environment Configuration

Create environment files locally. Never commit real credentials.

### Frontend `.env`

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend `.env`

```env
FLASK_ENV=development
PORT=5000

SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key

DATABASE_URL=your_database_connection_string

FRONTEND_URL=http://localhost:5173
```

**Security notes:**

- Never expose the Supabase secret key in frontend code.
- Never upload `.env` files to GitHub.
- Use environment variables for deployment credentials.
- Configure database Row Level Security policies.
- Restrict access to authority-only functionality.

---

## 🧪 AI & Computer Vision Methodology

LumaRoad is designed to use image-processing techniques and geospatial analytics to extract useful road-condition indicators.

### Night-Time Image Assessment

Potential processing stages:

1. Receive a submitted road image.
2. Validate the image and its quality.
3. Convert the image into a suitable processing format.
4. Calculate brightness and contrast indicators.
5. Estimate the proportion of dark regions.
6. Generate an assessment with confidence and limitations.
7. Associate the result with the reported location.

### Flood Image Assessment

Potential processing stages:

1. Receive a waterlogging or flood-related image.
2. Validate image quality.
3. Analyse visual characteristics.
4. Generate a preliminary visual assessment.
5. Associate the assessment with GPS and timestamp information.
6. Compare with other reports and available weather context.

These assessments are intended to support human review and inspection, not replace physical measurements or official road-condition assessments.

---

## 📊 Road Safety Impact

LumaRoad aims to support road safety through:

- Earlier identification of potentially hazardous road conditions.
- Improved visibility into poorly illuminated areas.
- Better awareness of reported flood-affected roads.
- Community participation in hazard identification.
- Data-driven prioritisation of infrastructure inspections.
- Improved tracking of unresolved road hazards.

### Target Users

| User                      | Intended Benefit                            |
| ------------------------- | ------------------------------------------- |
| Pedestrians               | Awareness of reported road hazards          |
| Two-wheeler riders        | Access to location-based hazard information |
| Citizens                  | A structured road hazard reporting system   |
| Municipal authorities     | Geospatial inspection prioritisation        |
| Road safety organisations | Consolidated hazard intelligence            |

---

## ⚠️ Limitations & Responsible Use

LumaRoad is a decision-support platform. Its outputs must be interpreted responsibly.

- Image brightness is not a calibrated measurement of street illumination.
- A dark image does not automatically establish that a road is unsafe.
- Image-based flood assessment cannot establish water depth or passability.
- Weather information does not prove that a specific road is flooded.
- Missing hazard reports do not mean that a road is safe.
- GPS information may be inaccurate.
- Community-submitted reports may be outdated or incorrect.
- AI confidence does not guarantee correctness.
- Night-time, rain, glare, low-quality images and rural conditions require dedicated testing.

All AI-generated assessments should include appropriate confidence, timestamps and verification information.

---

## 🗺️ Development Roadmap

- [x] Initial project workspace created.
- [x] Initial frontend interface generated.
- [x] Local frontend development environment running.
- [ ] Complete citizen reporting workflow.
- [ ] Backend REST API integration.
- [ ] Supabase database integration.
- [ ] GPS-based hazard reporting.
- [ ] Image upload and storage.
- [ ] OpenCV night-time image assessment.
- [ ] Flood intelligence module.
- [ ] Interactive geospatial hazard map.
- [ ] Temporal hazard analytics.
- [ ] Authority dashboard.
- [ ] Complaint escalation workflow.
- [ ] Hazard-aware route comparison.
- [ ] Testing and validation.
- [ ] Deployment and demonstration.

*The checklist reflects development progress, not independent validation of every feature.*

---

## 🧑‍💻 Development Philosophy

LumaRoad is being developed with the following principles:

1. **Safety First:** Prioritise outcomes that can support the protection of vulnerable road users.
2. **Evidence-Based Intelligence:** Use available visual, geographical and temporal evidence.
3. **Transparency:** Communicate AI confidence and limitations.
4. **Human Verification:** Support authority and community review.
5. **Modularity:** Keep individual services maintainable and extensible.
6. **Responsible AI:** Avoid presenting uncertain assessments as facts.

---

## 🔮 Future Scope

Potential future improvements include:

- More advanced computer vision models.
- Improved road-condition classification.
- Historical risk trend analysis.
- Automated hazard clustering.
- Better rural road coverage.
- Multilingual reporting.
- Additional official grievance integrations.
- Mobile-friendly reporting experience.
- More extensive validation using real-world road imagery.

These are proposed extensions and are not claims of current functionality.

---

## 🤝 Contributing

Contributions, ideas and feedback are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request describing the improvement.

Please include relevant testing information and avoid committing credentials or private data.

---

## 📜 License

This project is distributed under the license included in the repository.

See the [LICENSE](LICENSE) file for details.

---

## 🏆 Project Information

**Project:** LumaRoad Intelligence
**Hackathon:** Road Safety Hackathon 2027
**Domain:** Artificial Intelligence, Computer Vision and Geospatial Intelligence
**Focus:** Night-Time Road Visibility and Flood-Related Road Safety
**Primary Road Users:** Pedestrians and Two-Wheeler Riders
**Development:** Ongoing

---

\<p align="center">
&#x20; \<strong>🌙 LumaRoad Intelligence\</strong>
&#x20; \<br/>
&#x20; \<em>Turning road-condition data into actionable safety intelligence.\</em>
\</p>
