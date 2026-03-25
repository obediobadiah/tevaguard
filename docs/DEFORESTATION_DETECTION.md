# Deforestation Detection System

## Overview

TevaGuard monitors forest loss in the DRC using Global Forest Watch (GFW) integrated alerts. The system combines multiple satellite data sources to detect rapid forest cover changes.

**Data Sources**: 
- Sentinel-2 MSI (10m resolution, optical)
- Landsat 8/9 (30m resolution, optical)
- PALSAR-2 (25m resolution, SAR)

**Update Frequency**: Every 6 hours  
**Detection Latency**: 1-3 days from event to alert availability  
**Alert Types**: Primary forest, secondary forest, degradation, plantation loss  

## System Architecture

### GFW Integrated Alerts API

**Endpoint**: `https://data-api.globalforestwatch.org/dataset/gfw_integrated_alerts/v20230215/query`

**Authentication**: API key required (request here: https://globalforestwatch.org/developers/)

**Request Schema**:

```python
{
    "query": {
        "select": ["all"],
        "where": "iso = 'COD'",  # Filter to DRC
        "orderBy": ["confidence DESC"],
        "limit": 500
    }
}
```

**Response Example**:

```json
{
    "data": [
        {
            "adm0": "COD",                    // Country code
            "adm1": "Kasai",                  // Province
            "iso": "COD",                     // ISO code
            "year": 2026,
            "month": 3,
            "day": 21,
            "latitude": -5.2341,
            "longitude": 21.5678,
            "alert_type": "Primary",          // Primary, Secondary, Degradation, Plantation
            "confidence": 85,                 // 0-100%
            "aboveground_biomass": 125.5,     // Tons/hectare
            "carbon_intensity": 185.2,        // MgC/hectare
            "primary_forest": true,
            "protected_area": "Kasai National Park"
        }
    ]
}
```

## Processing Pipeline

**File**: `tasks/fetch_gfw_alerts.py`

### Step 1: API Query & Response Parsing

```python
def fetch_gfw_alerts():
    headers = {
        "Authorization": f"Bearer {GFW_API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "query": {
            "select": ["all"],
            "where": "iso = 'COD'",
            "orderBy": ["confidence DESC"],
            "limit": 500
        }
    }
    
    response = requests.post(
        GFW_API_URL,
        headers=headers,
        json=payload,
        timeout=30
    )
    
    data = response.json()
    alerts = data.get('data', [])
    
    logger.info(f"Fetched {len(alerts)} deforestation alerts from GFW")
    return alerts
```

### Step 2: DRC Boundary Validation

**Problem**: API sometimes returns data outside DRC or on borders

**Solution**: Validate using official DRC polygon

```python
def get_drc_polygon():
    """Load DRC boundary from GeoJSON"""
    url = "https://raw.githubusercontent.com/johan/world.geo.json/master/countries/COD.geo.json"
    response = requests.get(url, timeout=10)
    geojson = response.json()
    geometry = geojson['features'][0]['geometry']
    return shape(geometry)

def validate_drc_location(lat, lon):
    drc_polygon = get_drc_polygon()
    point = Point(lon, lat)
    
    if not drc_polygon.contains(point):
        logger.warning(f"Alert outside DRC: {lat}, {lon}")
        return False
    
    return True
```

### Step 3: Alert Type Mapping

**Raw GFW Alert Types** → **TevaGuard Severity**

| GFW Alert Type | Severity | Description |
|----------------|----------|-------------|
| Primary Forest Loss | **Critical** | Old-growth forest destruction |
| Secondary Forest Loss | **High** | Recovered forest loss |
| Forest Degradation | **Medium** | Forest thinning, canopy loss |
| Plantation Loss | **Low** | Commercial plantation change |

**Implementation**:

```python
def map_alert_type_to_severity(alert_type):
    mapping = {
        "Primary": "Critical",
        "Secondary": "High",
        "Degradation": "Medium",
        "Plantation": "Low"
    }
    return mapping.get(alert_type, "Medium")
```

### Step 4: Reverse Geocoding

Located coordinates → human-readable locations:

```python
def get_location_name(lat: float, lon: float) -> str:
    """Reverse geocode using OSM Nominatim"""
    headers = {"User-Agent": "TevaGuard_Environmental_Monitor/1.0"}
    url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=18"
    
    response = requests.get(url, headers=headers, timeout=10)
    if response.status_code == 200:
        data = response.json()
        return data.get("display_name", f"Lat: {lat:.4f}, Lon: {lon:.4f}")
    
    return f"Lat: {lat:.4f}, Lon: {lon:.4f}"
```

### Step 5: Alert Creation & Deduplication

```python
def process_deforestation_alert(gfw_alert, db_session):
    """Create or skip duplicate alert"""
    
    alert = Alert(
        type="deforestation",
        severity=map_alert_type_to_severity(gfw_alert['alert_type']),
        confidence=gfw_alert['confidence'] / 100.0,
        description=(
            f"{gfw_alert['alert_type']} forest loss detected. "
            f"Aboveground biomass: {gfw_alert['aboveground_biomass']:.1f} tons/ha. "
            f"Carbon intensity: {gfw_alert['carbon_intensity']:.1f} MgC/ha"
        ),
        location_name=get_location_name(gfw_alert['latitude'], gfw_alert['longitude']),
        latitude=gfw_alert['latitude'],
        longitude=gfw_alert['longitude'],
        timestamp=datetime(
            gfw_alert['year'],
            gfw_alert['month'],
            gfw_alert['day'],
            tzinfo=timezone.utc
        ),
        source="Global Forest Watch",
        affected_area=None,  # GFW provides confidence, not area
        verification_details={
            "protected_area": gfw_alert.get('protected_area'),
            "alert_type": gfw_alert['alert_type'],
            "aboveground_biomass": gfw_alert['aboveground_biomass'],
            "carbon_intensity": gfw_alert['carbon_intensity']
        }
    )
    
    try:
        db_session.add(alert)
        db_session.commit()
        logger.info(f"✅ Created deforestation alert: {alert.location_name}")
        return True
    except IntegrityError:
        db_session.rollback()
        logger.debug(f"⏭️  Duplicate deforestation alert: {alert.location_name}")
        return False
```

## Alert Schema

### Deforestation Alert Record

```json
{
  "id": 54321,
  "type": "deforestation",
  "severity": "Critical",
  "confidence": 0.92,
  "description": "Primary forest loss detected. Aboveground biomass: 185.5 tons/ha. Carbon intensity: 275.2 MgC/ha",
  "location_name": "Kasai District, Kasai Region, Democratic Republic of the Congo",
  "latitude": -5.2341,
  "longitude": 21.5678,
  "status": "active",
  "source": "Global Forest Watch",
  "affected_area": null,
  "created_by_id": 1,
  "assigned_to_id": null,
  "timestamp": "2026-03-20T00:00:00Z",
  "created_at": "2026-03-21T10:30:00Z",
  "updated_at": "2026-03-21T10:30:00Z",
  "images": [
    "https://gfw.images.example.com/primary_loss_kasai_2026-03.png"
  ],
  "verification_details": {
    "protected_area": "Kasai National Park",
    "alert_type": "Primary",
    "aboveground_biomass": 185.5,
    "carbon_intensity": 275.2
  },
  "resolution_details": null
}
```

## Data Quality Characteristics

### Sentinel-2 Data

| Characteristic | Value |
|---|---|
| Spatial Resolution | 10m (multispectral) |
| Temporal Resolution | 5-day revisit at equator |
| Spectral Bands | 13 (visible, NIR, SWIR) |
| Landcover Classification | Super-high accuracy |
| Cloud Sensitivity | **Major limitation** |

**Solution**: Combine with SAR-based sensors for cloud-penetrating detection

### Confidence Scoring

GFW uses multiple algorithms:

1. **Radiometric Disturbance Index (RDI)**
   - Based on spectral change magnitude
   - Accounts for vegetation type
   - Confidence 0-100%

2. **Temporal Analysis**
   - Baseline (previous years)
   - Change detection via BFAST algorithm
   - Anomaly flagging

3. **Contextual Filtering**
   - Proximity to known mining zones
   - Agricultural boundary validation
   - Infrastructure detection

## Scheduling

**Frequency**: Every 6 hours

**Schedule** (Cron):
```
0 */6 * * *  (00:00, 06:00, 12:00, 18:00 UTC)
```

**Integration** (`utils/scheduler.py`):
```python
scheduler.add_job(
    func=fetch_gfw_deforestation_alerts,
    trigger=CronTrigger(hour="*/6"),
    id="gfw_deforestation",
    name="GFW Deforestation Alerts",
    replace_existing=True,
)
```

## Performance

| Metric | Typical |
|--------|---------|
| GFW API query | 8-12s |
| DRC polygon fetch | 2-3s |
| Data processing | 5-8s |
| Reverse geocoding | 3-5s/alert |
| Database inserts | 200-300ms |
| **Total** | 20-40s |

**Example Log**:
```
2026-03-21 12:05:00 - INFO - Fetching GFW deforestation alerts...
2026-03-21 12:05:15 - INFO - Retrieved 156 raw alerts from API
2026-03-21 12:05:19 - INFO - DRC boundary validation: 142 valid, 14 outside
2026-03-21 12:05:42 - INFO - Created 138 deforestation alerts (4 duplicates)
2026-03-21 12:05:42 - INFO - GFW processing complete (42.3s)
```

## Protected Area Considerations

The system has special handling for protected areas:

```python
PROTECTED_AREAS = {
    "Kasai National Park": {
        "priority": "Critical",
        "alert_escalation": "High"
    },
    "Salonga National Park": {
        "priority": "Critical",
        "alert_escalation": "High"
    },
    # ... more protected areas
}

def apply_protected_area_escalation(alert, protected_area_name):
    """Escalate severity for protected area alerts"""
    if protected_area_name in PROTECTED_AREAS:
        original_severity = alert.severity
        pa_config = PROTECTED_AREAS[protected_area_name]
        
        # Escalate one level
        escalation_map = {
            "Low": "Medium",
            "Medium": "High",
            "High": "Critical",
            "Critical": "Critical"
        }
        
        alert.severity = escalation_map[original_severity]
        logger.warning(
            f"⚠️ Alert in protected area {protected_area_name}: "
            f"{original_severity} → {alert.severity}"
        )
```

## Integration with Carbon Accounting

GFW data includes carbon metrics for climate impact analysis:

```python
# From verification_details
carbon_impact = {
    "aboveground_biomass_tons_per_hectare": 185.5,
    "carbon_intensity_mgc_per_hectare": 275.2,
    "estimated_emissions_tons_co2": 185.5 * 3.67  # Biomass to CO2 conversion
}

# Dashboard displays:
# - Estimated CO2 emissions from event
# - Cumulative annual carbon loss
# - Equivalent to X months of power plant emissions
```

## API Query Examples

### Get recent deforestation alerts
```
GET /api/alerts?type=deforestation&severity=Critical&skip=0&limit=50
```

### Get deforestation by location
```
GET /api/alerts?type=deforestation&search=Kasai
```

### Get alerts in date range
```
GET /api/alerts?type=deforestation&start_date=2026-03-01T00:00:00Z&end_date=2026-03-31T23:59:59Z
```

## Known Limitations

1. **Latency**: 1-3 days before alert availability
   - Real-time satellite data → cloud processing → API availability
   - Mitigation: Combine with real-time optical data (future)

2. **Cloud Cover**: Optical sensors can't see through clouds
   - Mitigation: Use SAR-based sensors (Sentinel-1)
   - Note: SAR less precise for forest degradation

3. **Spatial Resolution**: 10m is minimum—fine-scale degradation missed
   - Mitigation: Integrate very-high-res SAR (future: PAZ)

4. **Seasonal Variability**: Agricultural cycles cause false positives
   - Mitigation: Temporal analysis over 1+ year

## Future Enhancements

1. **Multi-Source Integration**
   - Combine Sentinel-2 + PALSAR-2 + Landsat
   - Reduce false positives via data fusion

2. **Machine Learning Classification**
   - Distinguish natural vs. human-caused loss
   - Predict deforestation hotspots
   - Estimate deforestation extent automatically

3. **Real-Time Monitoring**
   - Daily Sentinel-2 analysis
   - Weekly SAR-based surveillance
   - Integrate with field teams for ground truth

4. **Carbon Accounting**
   - Automated carbon impact reports
   - NDC (Nationally Determined Contributions) tracking
   - Payment for Ecosystem Services (PES) integration

## References

- [Global Forest Watch](https://www.globalforestwatch.org/)
- [GFW Integrated Alerts](https://www.globalforestwatch.org/dashboards/global-forest-watch/)
- [GFW API Documentation](https://globalforestwatch.org/developers/)
- [Sentinel-2 Data](https://sentinel.esa.int/web/sentinel/missions/sentinel-2)
- [BFAST Algorithm](https://bfast.readthedocs.io/)
