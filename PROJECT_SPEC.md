# LUMAROAD INTELLIGENCE — COMPLETE FULL-STACK IMPLEMENTATION

## 1. Role and objective

Act as a senior full-stack developer, Python backend engineer, database architect, computer vision engineer, geospatial intelligence engineer, UI/UX engineer and QA engineer.

Work directly inside my existing LumaRoad Intelligence repository.

- Project: LumaRoad Intelligence
- Repository: https://github.com/loheth23/LumaRod
- Local workspace: E:\project\iit hackathon\lumarod
- Hackathon: Road Safety Hackathon 2027
- Challenge: Protecting Two-Wheeler Riders and Pedestrians
- Submission deadline: December 20, 2026
- Project type: Purely software-based road safety intelligence platform

Your objective is to transform my existing frontend prototype into a fully functional, cloud-connected application with a real backend, online SQL database, live maps, photo uploads, authentication, computer vision, weather intelligence, geospatial analysis and authority monitoring.

The application must be a genuinely working proof of concept, not just a visually impressive frontend.

## 2. Mandatory instructions

- Inspect the existing repository before making changes.
- Preserve the existing frontend design, layouts, animations, responsiveness and visual identity.
- Do not rebuild the frontend from scratch.
- Reuse existing components, utilities and design tokens.
- Follow the installed Taste frontend design skill if available.
- Replace mock data and placeholder functionality with actual backend integrations.
- Use compatible and stable dependencies.
- Prioritize free-tier services.
- Do not introduce paid services without approval.
- Do not fabricate API responses, database records, test results or AI accuracy.
- Do not expose credentials or sensitive information.
- Do not perform destructive Git or database operations without approval.
- Do not automatically commit or push changes.
- Do not stop after creating an implementation plan. Proceed with actual implementation.
- When external credentials are unavailable, continue implementing independent functionality.
- Prioritize a complete working end-to-end workflow before advanced features.
- Test each major feature after implementation.
- Preserve existing working functionality.
- Document all important architectural changes.

## 3. RTK and token optimization

RTK v1.4.0 is installed and configured globally for Codex CLI.

Verify that RTK integration is active and follow the installed RTK instructions.

Throughout development:

- Use RTK for supported terminal commands.
- Use targeted searches before reading files.
- Avoid unnecessary full-repository scans.
- Avoid repeatedly reading unchanged files.
- Exclude node_modules, dist, build, cache and virtual environment directories from unnecessary searches.
- Prefer targeted file modifications over complete rewrites.
- Keep terminal output concise.
- Summarize successful tests instead of printing excessive logs.
- Preserve relevant error details.
- Avoid unnecessarily long explanations.
- Maintain a concise PROGRESS.md file.
- Record completed tasks, pending tasks, blockers and architectural decisions.
- Reuse existing context whenever possible.
- Never sacrifice security, correctness, testing or implementation quality to reduce token consumption.

Save this project specification as PROJECT_SPEC.md if an equivalent document does not already exist.

For future sessions, use PROJECT_SPEC.md and PROGRESS.md to resume development efficiently.

## 4. Project overview

LumaRoad Intelligence is an AI-assisted geospatial road safety platform designed to identify, analyse, map and prioritize road hazards affecting pedestrians, two-wheeler riders and cyclists.

The platform focuses on:

- Poor night-time road visibility
- Non-functional streetlights
- Dark pedestrian crossings
- Flooding and waterlogging
- Road surface damage
- Community hazard reporting
- Geospatial vulnerability intelligence
- Weather-related road conditions
- Hazard-aware route comparison
- Infrastructure inspection prioritization
- Authority verification and resolution

The primary objective is to transform scattered road-condition reports into actionable road safety intelligence.

The platform must distinguish verified information, unverified citizen reports, experimental analysis and demonstration data.

## 5. Technology stack

Use the following preferred stack, adapting it only when the existing repository requires a justified change.

### Frontend

- Existing React application
- TypeScript where already supported
- Vite
- React Router
- Leaflet
- React Leaflet
- OpenStreetMap
- Recharts
- Lucide icons
- Existing CSS and design system
- Existing Taste design skill

### Backend

- Python
- Flask
- Flask-CORS
- Gunicorn
- Supabase Python SDK
- PostgreSQL-compatible database client
- Pydantic or equivalent request validation
- OpenCV Headless
- NumPy
- Pillow
- Requests or HTTPX
- Pytest

### Database and cloud services

- Supabase PostgreSQL
- PostGIS
- Supabase Authentication
- Supabase Storage

### External APIs

- OpenStreetMap
- Open-Meteo
- OpenRouteService
- Nominatim, if needed and used according to its usage policy

### Deployment

- Vercel for frontend
- Render for Flask backend
- Supabase for database, authentication and cloud storage

No OpenAI, Gemini or Claude API key is required for the initial OpenCV-based image analysis.

## 6. Repository audit

Before implementation:

1. Inspect the repository structure.
2. Identify existing frameworks and package versions.
3. Identify all frontend pages and routes.
4. Identify reusable components.
5. Identify mock data and hardcoded statistics.
6. Identify incomplete features.
7. Inspect existing API clients.
8. Check whether a backend already exists.
9. Inspect environment configuration without exposing secrets.
10. Inspect Git status and ignore rules.
11. Verify whether the existing frontend builds.
12. Identify potential dependency conflicts.

Create IMPLEMENTATION_PLAN.md containing:

- Existing architecture
- Current working features
- Missing features
- Required dependencies
- Proposed backend architecture
- Database architecture
- API integrations
- Implementation priorities
- Testing strategy
- Potential blockers

After the audit, immediately begin implementation.

## 7. Backend architecture

Create a modular Flask REST API.

Use a structure similar to the following, adapting it to the existing repository:

```text
backend/
  app/
    __init__.py
    config.py
    extensions.py
    routes/
      health.py
      auth.py
      reports.py
      uploads.py
      visibility.py
      floods.py
      weather.py
      routing.py
      dashboard.py
      authorities.py
    services/
      database_service.py
      storage_service.py
      vision_service.py
      weather_service.py
      routing_service.py
      risk_service.py
      geospatial_service.py
    middleware/
      authentication.py
      authorization.py
    utils/
      validators.py
      responses.py
      image_processing.py
  migrations/
  tests/
  requirements.txt
  .env.example
  wsgi.py
  README.md
```

Implement:

- Flask application factory
- Environment-based configuration
- Modular API routes
- Input validation
- Global exception handling
- Secure CORS configuration
- Authentication middleware
- Role-based authorization
- Structured logging
- Request timeouts
- Appropriate HTTP status codes
- File upload limits
- Database connection management
- Health-check endpoint
- Production Gunicorn configuration

Use consistent JSON responses.

Success response:

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed"
}
```

Error response:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request"
  }
}
```

Never expose credentials, authentication tokens or internal stack traces in production responses.

## 8. Online SQL database — Supabase PostgreSQL

Integrate a real online PostgreSQL database using Supabase.

Do not use localStorage or temporary JSON files as the primary database.

Enable PostGIS for geographical queries where supported.

Create executable, ordered SQL migration files.

### Table: profiles

- id
- display_name
- role
- created_at
- updated_at

Link the user ID to Supabase Authentication.

### Table: hazard_reports

- id
- reporter_id
- category
- title
- description
- latitude
- longitude
- geospatial_point
- severity
- verification_status
- resolution_status
- observed_at
- created_at
- updated_at

### Table: hazard_images

- id
- report_id
- storage_path
- mime_type
- file_size
- created_at

### Table: visibility_analysis

- id
- report_id
- average_brightness
- contrast
- dark_region_percentage
- overexposure_percentage
- sharpness
- visibility_indicator
- quality_flags
- analysis_method
- analysis_version
- created_at

### Table: flood_observations

- id
- report_id
- reported_condition
- image_assessment
- weather_context
- verification_status
- created_at

### Table: report_verifications

- id
- report_id
- verifier_id
- verification_result
- notes
- created_at

### Table: report_status_history

- id
- report_id
- previous_status
- new_status
- changed_by
- reason
- created_at

### Table: authority_actions

- id
- report_id
- authority_id
- action_type
- inspection_notes
- resolution_details
- created_at

### Table: notifications

- id
- recipient_id
- notification_type
- message
- is_read
- created_at

### Table: audit_logs

- id
- actor_id
- action_type
- target_entity
- target_id
- created_at

Adapt table names and fields where justified.

Implement:

- Primary keys
- Foreign keys
- Data constraints
- Spatial indexes
- Category indexes
- Status indexes
- Timestamp indexes
- Automatic updated-at timestamps
- Row Level Security
- Secure database functions where required
- Appropriate access policies
- Transaction-safe operations

Citizens must not be able to modify other users' private records.

Users must not be able to assign themselves authority privileges.

Public map responses must not expose reporter identities, email addresses or private account information.

Provide:

- SQL migration files
- Database setup instructions
- Database schema documentation
- Optional development seed data

Clearly label seed data as demonstration data and keep it separate from genuine reports.

Do not apply destructive migrations to existing databases without approval.

## 9. Authentication and authorization

Integrate Supabase Authentication.

Implement:

- Registration
- Login
- Logout
- Session persistence
- Password reset
- Protected routes
- Authentication loading states
- Authentication error handling
- User profile management
- Backend token verification

Support two user roles.

### Citizen

Can:

- Submit hazard reports
- Upload photographs
- View public hazard information
- Track their own reports
- View report status
- Receive relevant notifications

### Authority

Can:

- Review submitted reports
- Verify or reject reports
- Add inspection notes
- Update hazard status
- Resolve hazards
- View authority dashboard statistics
- Prioritize inspections
- Prepare complaint escalations

Authority roles must be assigned through a trusted administrative process.

Do not rely solely on frontend authorization.

Validate all protected backend operations.

## 10. Live interactive geographical map

Replace placeholder maps with a real Leaflet and OpenStreetMap integration.

Default location: Chennai, Tamil Nadu, India.

Implement:

- Real geographical map tiles
- Zoom and pan
- Responsive map container
- Full-screen map support where appropriate
- GPS location with explicit user permission
- Manual location selection
- Click-to-select coordinates
- Address search where supported
- Real database-driven hazard markers
- Marker clustering
- Marker popups
- Hazard details
- Category filtering
- Severity filtering
- Verification filtering
- Recency filtering
- Resolution filtering
- Heatmap or density visualization
- Automatic marker refresh after report creation
- Loading states
- Empty states
- Map tile failure handling

Hazard categories:

- Poor street lighting
- Non-functional streetlights
- Dark pedestrian crossings
- Waterlogging
- Flooded roads
- Potholes
- Damaged road surfaces
- Obstructed pedestrian pathways
- Other road visibility hazards

Use distinct marker styles for different hazard categories.

Show verification and resolution status.

Include proper OpenStreetMap attribution.

Respect map tile and geocoding usage policies.

Do not implement unrestricted autocomplete against the public Nominatim service.

If GPS permission is denied, allow manual location selection.

Do not continuously track user movements.

## 11. Photo upload and cloud storage

Integrate Supabase Storage.

Create a private storage bucket named hazard-images.

Implement:

- Image file selection
- Mobile camera capture
- Drag-and-drop upload
- Image preview
- Image removal
- Upload progress where supported
- Image compression
- File size validation
- MIME type validation
- Actual image decoding validation
- Safe image re-encoding
- EXIF metadata removal
- Unique storage filenames
- Secure storage permissions
- Signed image URLs
- Upload retry handling
- Upload failure handling

Support:

- JPEG
- PNG
- WebP

Use a configurable maximum file size, initially 10 MB.

Prevent:

- Arbitrary executable uploads
- Path traversal
- Unauthorized file access
- Exposure of private metadata
- Unrestricted access to storage objects

Associate uploaded images with corresponding hazard reports.

If report creation fails after image upload, implement safe cleanup or orphan-file recovery.

Encourage users to upload road-condition photographs without identifiable faces, vehicle registration numbers or unnecessary personal information.

Do not implement facial recognition or vehicle tracking.

## 12. Computer vision — night-time visibility assessment

Implement actual image processing using OpenCV, NumPy and Pillow.

Calculate:

- Average grayscale brightness
- Relative luminance proxy
- Brightness distribution
- Image contrast
- Dark-pixel percentage
- Overexposed-pixel percentage
- Image sharpness
- Image quality flags
- Visibility indicators

Develop an explainable and configurable heuristic scoring methodology.

Display analysis results in the existing frontend:

- Visibility indicator
- Brightness metric
- Contrast metric
- Dark-region percentage
- Image quality warnings
- Explanation of results
- Analysis timestamp
- Analysis method

Save analysis results to PostgreSQL.

Scientific limitations:

- Image brightness is not calibrated street illumination.
- Do not present image brightness as measured lux.
- Camera exposure affects the results.
- Different cameras may produce different measurements.
- Headlights, reflections, rain and shadows can affect analysis.
- Image quality does not guarantee actual road visibility.
- A single photograph cannot establish whether a road is safe.
- Do not represent heuristic calculations as a trained AI model.
- Do not invent accuracy percentages or validation results.

Create automated tests using controlled synthetic bright, dark, blurred and overexposed images.

Document the methodology.

## 13. Flood and waterlogging intelligence

Implement a complete flood and waterlogging reporting module.

Support:

- Citizen-reported waterlogging
- Flood photographs
- Geographical coordinates
- Observation timestamps
- User-reported conditions
- Weather context
- Historical reports
- Verification status
- Resolution status
- Map visualization

If a suitable validated computer vision model is unavailable, implement user-report-based assessment with clearly labeled experimental image indicators.

Do not:

- Invent flood detection accuracy.
- Estimate flood depth from ordinary photographs.
- Claim that a flooded road is passable based on image analysis.
- Encourage users to enter flooded areas to collect evidence.

Distinguish verified observations, unverified reports and experimental assessments.

## 14. Live weather integration

Integrate Open-Meteo through the Flask backend.

API documentation:

https://open-meteo.com/en/docs

Retrieve weather information using selected geographical coordinates.

Display:

- Current temperature
- Current weather conditions
- Rainfall
- Precipitation
- Hourly forecast
- Precipitation probability where available
- Last updated timestamp

Implement:

- API request timeouts
- Response validation
- Caching
- Error handling
- Loading states
- Weather attribution
- Appropriate fallback behavior

If the API fails, display unavailable or appropriately labeled stale information.

Do not fabricate weather information.

Rainfall data provides contextual information but does not prove that a road is flooded.

## 15. Route intelligence

Integrate OpenRouteService through the Flask backend.

Account and API key:

https://account.heigit.org/

Documentation:

https://openrouteservice.org/dev/

Keep the API key exclusively on the backend.

Implement:

- Origin selection
- Destination selection
- Map-based location selection
- Route generation
- Route geometry visualization
- Route distance
- Estimated travel duration
- Alternative routes where supported
- Nearby reported hazards
- Hazard exposure comparison

Use PostGIS or another appropriate geospatial method to identify hazards near route geometries.

Consider:

- Hazard proximity
- Hazard category
- Reported severity
- Verification status
- Report recency
- Resolution status

Display understandable route comparison indicators.

Use supported routing profiles.

Do not represent cycling or car routing as motorcycle-specific routing unless explicitly supported by the provider.

Clearly communicate that:

- Hazard information may be incomplete.
- Unreported hazards may exist.
- Reports may be outdated.
- Routing information is advisory.
- No route is guaranteed safe.

Do not fabricate route geometries, travel times or distances when the API fails.

## 16. Geospatial intelligence

Implement meaningful geographical analysis using PostGIS and appropriate libraries.

Support:

- Nearby hazard queries
- Bounding-box queries
- Spatial clustering
- Hazard density
- Repeated hazard locations
- Unresolved hazard concentrations
- Recurring waterlogging locations
- Recurring lighting complaints
- Geographical inspection priorities

Use efficient spatial indexes and queries.

Avoid downloading the entire database for every map request.

Support pagination and geographical filtering.

## 17. Temporal intelligence

Implement:

- Report frequency analysis
- Report freshness
- Historical reporting trends
- Daily and weekly trends
- Recurring hazard observations
- Unresolved hazard duration
- Verification history
- Resolution history

Create an explainable inspection-priority scoring methodology based on:

- Reported severity
- Verification status
- Report recency
- Repeated observations
- Unresolved duration
- Geographical concentration

Document the scoring methodology and make weights configurable.

Treat the output as an inspection-priority indicator, not a statistically validated crash probability.

Do not claim crash reduction without supporting evidence.

## 18. Complete citizen reporting workflow

Connect the existing reporting interface to the backend.

A citizen must be able to:

1. Register or sign in.
2. Open the reporting page.
3. Select a hazard category.
4. Enter a title and description.
5. Select a geographical location.
6. Upload an optional photograph.
7. Preview the report.
8. Submit the report.
9. Store the photograph in Supabase Storage.
10. Store the report in online PostgreSQL.
11. Perform applicable image analysis.
12. Display the report details.
13. Display the hazard marker on the live map.
14. Track verification and resolution status.

Implement:

- Form validation
- Submission progress
- Duplicate submission prevention
- Clear success messages
- Error messages
- Retry behavior
- Responsive mobile layout

Reports must remain available after refreshing the browser or restarting the backend.

This workflow is the highest implementation priority.

## 19. Authority dashboard

Connect the existing authority dashboard to actual database records.

Display:

- Total hazard reports
- Pending verification
- Verified reports
- Rejected reports
- Unresolved hazards
- Resolved hazards
- Lighting-related hazards
- Flood-related hazards
- Hazard category distribution
- Reporting trends
- Geographical hotspots
- Inspection priorities
- Recent authority actions

Implement:

- Search
- Filters
- Sorting
- Pagination
- Report details
- Image viewing
- Verification actions
- Inspection notes
- Resolution actions
- Status history
- Map-based inspection overview

Dashboard statistics must update when database records change.

Do not use hardcoded statistics.

If no reports exist, display an appropriate empty state.

All authority actions must be protected by backend authorization and recorded in the audit log.

## 20. Government complaint escalation

Implement an internal escalation workflow.

Allow authorized users to prepare structured road hazard complaints containing:

- Hazard category
- Description
- Geographical location
- Relevant photographs
- Verification status
- Inspection notes
- Observation timestamp

Support copying or exporting the prepared complaint.

Only implement direct government complaint submission if an official, documented and authorized API is available.

Never claim that a complaint was submitted to a government department without actual confirmation.

Distinguish:

- Internal escalation
- Complaint prepared
- External submission confirmed

This feature is secondary to the essential working prototype.

## 21. REST API endpoints

Implement and document appropriate endpoints.

### System

```text
GET /api/health
GET /api/health/database
```

Database health responses must not reveal sensitive configuration.

### Reports

```text
GET    /api/reports
POST   /api/reports
GET    /api/reports/:id
PATCH  /api/reports/:id
GET    /api/reports/my
GET    /api/reports/nearby
GET    /api/reports/:id/history
```

### Images

```text
POST   /api/uploads
GET    /api/reports/:id/images
DELETE /api/uploads/:id
```

### Computer vision

```text
POST /api/analysis/visibility
GET  /api/reports/:id/analysis
```

### Maps

```text
GET /api/map/hazards
GET /api/map/hotspots
GET /api/map/heatmap
```

### Weather

```text
GET /api/weather/current
GET /api/weather/forecast
```

### Routing

```text
POST /api/routes/compare
```

### Dashboard

```text
GET /api/dashboard/statistics
GET /api/dashboard/trends
GET /api/dashboard/categories
GET /api/dashboard/priorities
```

### Authority

```text
GET   /api/authority/reports
PATCH /api/authority/reports/:id/verify
PATCH /api/authority/reports/:id/status
POST  /api/authority/reports/:id/inspection
```

Adapt endpoint names to the existing application where appropriate.

Validate permissions, query parameters and request payloads.

Ensure static endpoint names do not conflict with dynamic ID routes.

Document example requests and responses.

## 22. Frontend API integration

Create a reusable frontend API client.

Implement:

- Centralized backend URL configuration
- Authentication token handling
- Request timeouts
- Error handling
- Typed responses where TypeScript is supported
- Loading states
- Empty states
- Retry behavior
- Data refresh after successful mutations

Connect all essential existing pages to actual backend endpoints.

Replace obsolete mock data only after its replacement works.

Preserve existing visual quality.

Avoid unnecessary redesigns.

Do not expose internal API errors or credentials.

## 23. API keys and external services

The following external services will be configured by my team.

### Supabase

Dashboard:

https://supabase.com/dashboard

API key documentation:

https://supabase.com/docs/guides/api/api-keys

Required credentials:

- Supabase project URL
- Supabase publishable key
- Supabase secret key
- PostgreSQL connection string

Use Supabase for:

- Online PostgreSQL
- PostGIS
- Authentication
- Photo storage

### OpenRouteService

Account:

https://account.heigit.org/

Documentation:

https://openrouteservice.org/dev/

Required credential:

- OpenRouteService API key

### Render

Dashboard:

https://dashboard.render.com/

Use for Flask backend deployment.

### Vercel

Dashboard:

https://vercel.com/dashboard

Use for frontend deployment.

### OpenStreetMap

https://www.openstreetmap.org/

No API key required for standard public map tile usage, subject to usage policies.

### Leaflet

https://leafletjs.com/

No API key required.

### Open-Meteo

https://open-meteo.com/en/docs

No API key required for eligible free usage.

### Nominatim

https://nominatim.org/

No API key required for eligible public usage, subject to restrictions.

### OpenCV

https://opencv.org/

No API key required.

### PostGIS

https://postgis.net/

No API key required.

## 24. Environment variables

Create appropriate frontend and backend .env.example files.

### Frontend .env.example

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_API_BASE_URL=http://localhost:5000
```

### Backend .env.example

```env
SUPABASE_URL=
SUPABASE_SECRET_KEY=
DATABASE_URL=
OPENROUTESERVICE_API_KEY=
SUPABASE_STORAGE_BUCKET=hazard-images
ALLOWED_ORIGINS=http://localhost:5173
FLASK_ENV=development
MAX_UPLOAD_MB=10
```

Adapt variable names to the actual SDK and application configuration.

If a legacy Supabase service-role key is required, document the distinction between legacy and newer secret keys.

Use the appropriate Supabase database connection mode for the deployment environment.

Never expose the following variables to the frontend:

- DATABASE_URL
- SUPABASE_SECRET_KEY
- SUPABASE_SERVICE_ROLE_KEY
- OPENROUTESERVICE_API_KEY

Create API_SETUP.md containing:

- Required services
- Official registration links
- Credential acquisition instructions
- Environment variable names
- Exact environment file locations
- SQL migration instructions
- Storage configuration
- Authentication configuration
- Connection testing instructions
- Common errors and solutions

When credentials are required, clearly tell me which values must be configured locally.

Do not ask me to paste secret credentials into the Codex conversation.

Do not print existing environment file contents.

Continue implementing independent functionality while credentials are being prepared.

## 25. Security and privacy

Implement appropriate security controls.

Include:

- Server-side authorization
- Authentication token verification
- Row Level Security
- Parameterized SQL queries
- Input validation
- Secure file upload handling
- Configurable rate limiting
- Restricted CORS origins
- Request size limits
- Secure error handling
- Private image storage
- Signed image URLs
- Secret management
- Dependency vulnerability review
- Audit logging

Do not expose:

- Database passwords
- Secret API keys
- Private user information
- Reporter email addresses
- Authentication tokens
- Private storage objects

Collect only necessary information.

Request location permission only when needed.

Do not track user movements in the background.

Avoid unnecessary collection of personal information.

## 26. Git configuration

Inspect the existing .gitignore file.

Ensure the following are excluded where appropriate:

```gitignore
node_modules/
dist/
build/
.env
.env.*
!.env.example
.venv/
venv/
__pycache__/
*.pyc
.pytest_cache/
.coverage
coverage/
*.log
.taste-skill/
taste-skill/
```

Preserve existing valid ignore rules.

Do not delete local Taste skill files.

Do not remove RTK configuration unnecessarily.

Check whether sensitive environment files are tracked without displaying their contents.

If tracked credentials are discovered, notify me and explain safe remediation, including credential rotation.

Do not rewrite Git history without approval.

Do not use force push.

Do not commit or push automatically.

## 27. Windows local development

Make the application easy to run on Windows.

Provide exact instructions for:

- Installing frontend dependencies
- Creating a Python virtual environment
- Installing backend dependencies
- Configuring environment variables
- Applying SQL migrations
- Starting Flask
- Starting the frontend
- Checking backend health
- Checking database connectivity
- Testing photo uploads

Where practical, create a PowerShell development script that starts both frontend and backend.

Do not require Docker unless necessary.

Use the existing E drive project workspace.

Avoid unnecessary installations on the Windows system drive.

## 28. Cloud deployment

Prepare the project for actual online deployment.

### Vercel frontend

Configure:

- Correct project root
- Build command
- Output directory
- Environment variables
- SPA routing
- Production backend URL

### Render backend

Configure:

- Python runtime
- Build command
- Gunicorn start command
- Health-check path
- Environment variables
- Production CORS origins
- Database connectivity
- Storage connectivity

### Supabase

Document:

- Project creation
- SQL migrations
- PostGIS configuration
- Storage bucket creation
- Storage policies
- Authentication settings
- Production redirect URLs
- Database connection configuration

Create appropriate deployment configuration files.

Create DEPLOYMENT.md containing exact deployment instructions.

Do not claim deployment is complete until the deployed application has been verified.

Document free-tier cold starts, usage limits and service restrictions.

Ask for approval before production database changes or external deployment actions.

## 29. Testing and verification

Implement automated tests wherever practical.

### Backend testing

- Health endpoint
- Request validation
- Authentication
- Authorization
- Database operations
- Hazard report creation
- Invalid report handling
- File upload validation
- Image analysis
- Weather API error handling
- Routing API error handling
- Dashboard aggregation
- Access control

### Frontend testing

- Production build
- Navigation
- Report form validation
- Live map rendering
- Photo preview
- API integration
- Loading states
- Error states
- Authentication
- Mobile responsiveness

### End-to-end acceptance test

Verify the following using actual configured services:

1. Register or sign in as a citizen.
2. Open the live geographical map.
3. Select a road location.
4. Create a hazard report.
5. Upload a valid road photograph.
6. Store the photograph in Supabase Storage.
7. Save the report to online PostgreSQL.
8. Perform applicable computer vision analysis.
9. Display the hazard on the live map.
10. Refresh the browser.
11. Confirm the report persists.
12. Sign in with an authorized authority account.
13. Verify the report.
14. Update its resolution status.
15. Confirm dashboard statistics update.
16. Confirm unauthorized users cannot perform authority actions.

Do not claim this test passed if credentials or external services are unavailable.

Distinguish mocked unit tests from real integration tests.

Create TEST_REPORT.md containing:

- Tests executed
- Commands executed
- Actual results
- Failed tests
- Untested features
- External service blockers
- Known limitations

## 30. Hackathon documentation

Update the README accurately.

Include:

- Project overview
- Hackathon challenge
- Problem statement
- Protected road users
- Proposed solution
- Novelty
- System architecture
- Technology stack
- Implemented features
- Planned features
- Database architecture
- Local setup instructions
- API configuration
- Deployment instructions
- Computer vision methodology
- Geospatial methodology
- Road safety impact
- Evidence and feasibility
- Limitations
- Dataset and library credits
- Future scope

Clearly distinguish completed functionality from proposed functionality.

Do not fabricate:

- Crash reduction percentages
- Model accuracy
- Government partnerships
- Real-world deployment results
- User adoption statistics
- Verified road safety improvements

Document limitations involving:

- Night-time photography
- Camera exposure
- Rain
- Rural map coverage
- Incomplete citizen reports
- Unverified observations
- External API availability
- Free-tier infrastructure

Create a concise DEMO_GUIDE.md explaining how to demonstrate the actual working application within two minutes.

The demonstration must show functionality that runs from the repository.

## 31. Implementation priorities

### P0 — Essential working prototype

Complete these first:

1. Repository audit
2. Existing frontend build verification
3. Flask backend
4. Supabase PostgreSQL migrations
5. Authentication
6. Live Leaflet map
7. Cloud photo upload
8. Citizen hazard reporting
9. Persistent online database records
10. Database-driven map markers
11. Basic authority dashboard

### P1 — Core intelligence

Complete after P0:

1. OpenCV visibility assessment
2. Flood and waterlogging reporting
3. Open-Meteo weather integration
4. Geospatial clustering
5. Temporal reporting trends
6. Authority verification
7. Hazard resolution
8. Inspection prioritization

### P2 — Advanced features

Complete if time and credentials permit:

1. OpenRouteService integration
2. Route hazard exposure comparison
3. Heatmaps
4. Notifications
5. Complaint preparation and export

### P3 — Final preparation

1. Security review
2. Automated testing
3. End-to-end integration testing
4. Production build
5. Deployment configuration
6. Documentation
7. Hackathon demonstration preparation

Complete P0 before spending substantial time on advanced features.

Do not overengineer the project.

Reserve sufficient time for testing and deployment.

## 32. Progress tracking

Maintain PROGRESS.md throughout development.

Use a concise structure:

```markdown
# LumaRoad Development Progress

## Completed

## In Progress

## Pending

## External Credentials Required

## Tests Passed

## Known Issues

## Architectural Decisions

## Next Steps
```

Update this file after each major implementation phase.

Use it to resume development without repeatedly scanning the entire repository.

## 33. Final deliverables

Provide:

1. Existing frontend connected to the real backend.
2. Functional Flask REST API.
3. Supabase PostgreSQL migrations.
4. PostGIS integration.
5. Secure authentication.
6. Working cloud image uploads.
7. Real interactive geographical map.
8. Persistent hazard reporting.
9. Actual OpenCV visibility analysis.
10. Flood and waterlogging reporting.
11. Live weather integration.
12. Geospatial hazard intelligence.
13. Temporal reporting intelligence.
14. Functional authority dashboard.
15. Route comparison if time and credentials permit.
16. Frontend and backend environment templates.
17. API_SETUP.md.
18. IMPLEMENTATION_PLAN.md.
19. PROJECT_SPEC.md.
20. PROGRESS.md.
21. DEPLOYMENT.md.
22. TEST_REPORT.md.
23. DEMO_GUIDE.md.
24. Updated README.
25. Updated .gitignore.
26. Windows local development instructions.

At completion, provide a concise implementation summary containing:

- Files created
- Files modified
- Dependencies installed
- Database migrations created
- Implemented features
- Successfully tested features
- Features awaiting credentials
- Remaining bugs
- Known limitations
- Exact commands required to run the application
- Exact actions required from me

## 34. Begin execution immediately

Start by verifying RTK integration, inspecting the existing repository and checking whether the frontend builds.

Create the implementation plan and begin P0 implementation immediately.

Do not stop after explaining what you intend to do.

Make actual repository changes.

Preserve the existing frontend design.

Use token-efficient development practices.

Run relevant tests after each major implementation phase.

If external credentials are required, provide precise configuration instructions and continue implementing independent functionality.

Ask for approval before destructive operations, paid services, production database changes, external deployments or pushing code to GitHub.

The highest-priority acceptance workflow is:

Citizen authentication → Live map location selection → Hazard report creation → Photo upload → Supabase Storage → Online PostgreSQL → Computer vision analysis → Database-driven map marker → Authority dashboard → Verification → Hazard resolution.

The final goal is a genuinely functional, secure, cloud-connected and demonstrable LumaRoad Intelligence platform.

Begin implementation now.