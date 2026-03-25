# TevaGuard Alerts Architecture

## Overview

TevaGuard monitors the Democratic Republic of Congo (DRC) for environmental threats across five threat categories. Each alert type is processed through a dedicated pipeline and stored in a unified database, accessible via RESTful API.

## System Architecture

### Data Flow

```
External Data Sources (Raw)
    ↓
Task Processors (fetch_*.py)
    ↓
Risk Calculation & Validation
    ↓
Alert Database (PostgreSQL)
    ↓
REST API (/api/alerts)
    ↓
Dashboard & Client Applications
```

### Core Components

1. **Data Sources**: NASA FIRMS, Global Forest Watch, Google Earth Engine, Sentinel-5P, Mining registries
2. **Task Layer**: Background jobs that fetch and process remote sensing data
3. **Database**: Centralized Alert model storing all threat detections
4. **API Layer**: FastAPI REST endpoints for CRUD operations and filtering
5. **Scheduler**: APScheduler background daemon running fetch tasks on intervals

## Alert Model

All alerts follow a unified schema defined in `models/alert/alert.py`:

```python
class Alert(Base):
    __tablename__ = "alerts"
    
    # Primary fields
    id                      # Unique identifier (auto-increment)
    type                    # fire | deforestation | inland_fishing_risk | pollution | mining
    severity                # Low | Medium | High | Critical
    confidence              # 0.0-1.0 (varies by data source)
    description             # Alert text
    
    # Location
    location_name           # Human-readable location (reverse geocoded)
    latitude                # WGS84 decimal degrees
    longitude               # WGS84 decimal degrees
    
    # Status tracking
    status                  # active | investigating | verified | resolved
    source                  # NASA FIRMS | Global Forest Watch | GEE | etc.
    affected_area           # Optional: "12.5 hectares", "3.2 km²"
    
    # Relationships
    created_by_id           # User who created/reported
    assigned_to_id          # User assigned to investigate
    
    # Additional data (JSON)
    images                  # Array of image/evidence URLs
    verification_details    # JSON blob for additional data
    resolution_details      # JSON blob for resolution info
    
    # Timestamps
    created_at              # Server timestamp
    updated_at              # Last modification time
    timestamp               # Alert detection time
```

### Unique Constraints

A unique constraint prevents duplicate alerts at the same location + time:
```
UNIQUE (type, latitude, longitude, timestamp)
```

## Alert Types

### 1. Fire Detection (`type: "fire"`)
- **Source**: NASA FIRMS (Moderate Resolution Imaging Spectroradiometer)
- **Frequency**: Every 4 hours
- **Thresholds**:
  - High Confidence (≥90%): Likely active fire
  - Medium Confidence (80-89%): Probable fire
  - Low Confidence (<80%): Uncertain heat anomaly
- **Severity Mapping**: Confidence % → High/Medium/Low
- **Task**: `tasks/fetch_nasa_firms.py`

### 2. Deforestation Detection (`type: "deforestation"`)
- **Source**: Global Forest Watch (Sentinel-2 MSI)
- **Frequency**: Every 6 hours
- **Data**: Tree cover loss alerts with 10m resolution
- **Severity**: Based on alert type (Primary/Secondary/Degradation)
- **Validation**: DRC polygon boundary filtering
- **Task**: `tasks/fetch_gfw_alerts.py`

### 3. Inland Fishing Risk (`type: "inland_fishing_risk"`)
- **Source**: Google Earth Engine (Sentinel-1 SAR + Sentinel-2 MSI)
- **Frequency**: Every 8 hours
- **Algorithm**: 6-step adaptive threshold boat detection
- **Risk Threshold**: 0.4+ (0.0-1.0 scale)
- **Severity**: Based on risk score (0-0.3: Low, 0.3-0.6: Medium, 0.6-0.8: High, 0.8-1.0: Critical)
- **Task**: `tasks/fetch_inland_fishing_risk.py`

### 4. Pollution Detection (`type: "pollution"`)
- **Source**: ESA Sentinel-5P (NO₂, CO atmospheric sensors)
- **Frequency**: Every 12 hours
- **Detects**: Industrial emissions, vehicle pollution hotspots
- **Thresholds**: Regional baseline + anomaly detection
- **Severity**: Based on concentration levels
- **Task**: `tasks/fetch_pollution_alerts.py`

### 5. Mining Threat Detection (`type: "mining"`)
- **Source**: GFW Mining alerts, Sentinel-2 visual change detection
- **Frequency**: Every 12 hours
- **Detects**: Illegal mining operations, mining expansion
- **Regions**: Known mining zones (Kasai, Katanga, oriented search areas)
- **Severity**: Detection confidence + area impact
- **Task**: `tasks/fetch_mining_alerts.py`

## API Endpoints

All endpoints require authentication (JWT bearer token).

### List Alerts
```
GET /api/alerts?type=fire&severity=High&status=active&skip=0&limit=100
```

Query parameters:
- `type`: Filter by alert type
- `severity`: Filter by severity level
- `status`: Filter by status (active, investigating, verified, resolved)
- `search`: Full-text search in description/location
- `start_date`: ISO format date filter (inclusive)
- `end_date`: ISO format date filter (inclusive)
- `skip`: Pagination offset (default: 0)
- `limit`: Result limit per page (default: 100, max: 500)

Response: `List[Alert]` with pagination

### Get Single Alert
```
GET /api/alerts/{alert_id}
```

### Create Alert (Manual Report)
```
POST /api/alerts
{
  "type": "fire",
  "severity": "High",
  "confidence": 0.92,
  "description": "Active fire detected near Kasai River",
  "location_name": "Kasai District, DRC",
  "latitude": -5.123,
  "longitude": 21.456
}
```

### Update Alert Status
```
PATCH /api/alerts/{alert_id}/status
{
  "status": "investigating",
  "assigned_to_id": 5
}
```

### Delete Alert
```
DELETE /api/alerts/{alert_id}
```

## Background Task Scheduler

The `utils/scheduler.py` module initializes APScheduler with the following jobs:

| Task | Type | Frequency | Command |
|------|------|-----------|---------|
| GFW Deforestation | Deforestation | Every 6 hours | `fetch_gfw_deforestation_alerts()` |
| NASA FIRMS | Fire | Every 4 hours | `fetch_nasa_firms_data()` |
| Inland Fishing | Fishing | Every 8 hours | `fetch_inland_fishing_risk()` |
| Mining Threats | Mining | Every 12 hours | `process_mining_threats()` |
| Pollution (Sentinel-5P) | Pollution | Every 12 hours | `fetch_pollution_alerts()` |

**Initialization**: Called in `main.py` FastAPI startup event

```python
from utils.scheduler import init_scheduler

@app.on_event("startup")
async def startup_event():
    init_scheduler()
```

## Data Processing Workflow

### 1. Fetch Phase
- Connect to external API/data source
- Apply geographic boundary filters (DRC polygon)
- Extract raw detections

### 2. Enrichment Phase
- Reverse geocode coordinates → `location_name`
- Calculate severity/risk scores
- Validate data quality

### 3. Deduplication Phase
- Check unique constraint: `(type, latitude, longitude, timestamp)`
- Skip if duplicate exists
- Log conflicts

### 4. Storage Phase
- Insert into `alerts` table
- Link to source (`created_by_id` = system user)
- Set initial status = "active"

### 5. Status Phase
- Log success/failure count
- Report processing time
- Alert on errors

## Error Handling

All tasks follow consistent error handling:

```python
try:
    # Data fetch/processing
except IntegrityError:
    logger.warning(f"Duplicate alert (already in DB): {location}, {timestamp}")
except requests.Timeout:
    logger.error("API timeout - will retry next cycle")
except Exception as e:
    logger.error(f"Unexpected error: {e}")
    # Continue with next alert
```

## Configuration

Environment variables (`.env`):

```
# Database
DATABASE_URL=postgresql://user:pass@localhost/tevaguard_db

# GFW API
GFW_API_KEY=your_gfw_api_key

# GEE
GEE_PROJECT_ID=tevaguarg

# NASA FIRMS
NASA_FIRMS_API=https://firms.modaps.eosdis.nasa.gov/api/area/csv/

# Email alerts (future)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
ALERT_EMAIL=alerts@tevaguard.org
```

## Monitoring & Alerts

**Key Metrics to Monitor**:
- Alerts created per hour (should match expected frequency)
- Duplicate rate (should be <10%)
- API response time
- Database size growth
- Scheduler job success rate

**Alert on**:
- ❌ No alerts received for >2x expected interval
- ❌ >50% duplicate rate (indicates duplicate checking failure)
- ❌ Task execution time exceeding 30 minutes
- ❌ API response errors (5xx or timeout)

## Security

- All API endpoints require JWT bearer token authentication
- Rate limiting: 1000 requests/hour per user
- SQL injection prevention: SQLAlchemy ORM parameterization
- CORS: Configured for frontend domain only
- HTTPS: Required for production

## Performance Characteristics

| Metric | Target | Current |
|--------|--------|---------|
| GFW fetch time | <30s | ~15s |
| NASA FIRMS fetch | <20s | ~10s |
| Inland Fishing (GEE) | <60s | ~45s |
| Mining detection | <30s | ~20s |
| Pollution fetch | <30s | ~25s |
| DB insert (per alert) | <500ms | ~100ms |

## Related Documentation

- [Fire Detection System](FIRE_DETECTION.md)
- [Deforestation Detection System](DEFORESTATION_DETECTION.md)
- [Inland Fishing Risk Detection](FISHING_DETECTION.md)
- [Pollution Detection System](POLLUTION_DETECTION.md)
- [Mining Threat Detection](MINING_DETECTION.md)
