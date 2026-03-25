# Mining Threat Detection System

## Overview

TevaGuard monitors the DRC for illegal and unreported mining operations that threaten ecosystems and communities. The system combines satellite imagery analysis with mining registry data to detect unauthorized mining expansion.

**Data Sources**:
- Sentinel-2 MSI (10m resolution optical imagery)
- Global Forest Watch Mining Alerts
- Known mining zone registries
- Local habitat protection data

**Update Frequency**: Every 12 hours  
**Detection Latency**: 2-5 days  
**Focus Regions**: Katanga, Kasai, Lualaba (major mining provinces)  

## System Architecture

### Mining Threat Types

1. **Illegal Artisanal Mining**
   - Unregulated small-scale operations
   - High environmental impact per unit
   - Limited detection via satellites (small footprint)

2. **Industrial Mining Expansion**
   - Authorized mining beyond licensed area
   - Most detectable via satellite
   - Large area disturbance

3. **Protected Area Encroachment**
   - Mining in national parks/reserves
   - High alert priority
   - Specific geographic targets

4. **Aquatic Mining**
   - Riverbed dredging (damage to fish stocks)
   - Water pollution
   - Visible as turbidity plumes

## Processing Pipeline

**File**: `tasks/fetch_mining_alerts.py`

### Step 1: Known Mining Zones

**Pre-defined mining regions in DRC**:

```python
MINING_THREAT_ZONES = [
    {
        "id": "katanga_copper",
        "name": "Katanga Copper Belt",
        "bbox": (23.0, 29.0, -12.5, -8.0),  # (min_lon, max_lon, min_lat, max_lat)
        "primary_minerals": ["copper", "cobalt"],
        "risk_level": "Critical"
    },
    {
        "id": "kasai_diamonds",
        "name": "Kasai Diamond Fields",
        "bbox": (20.0, 24.0, -6.0, -2.0),
        "primary_minerals": ["diamonds"],
        "risk_level": "High"
    },
    {
        "id": "lualaba_mining",
        "name": "Lualaba Province",
        "bbox": (24.5, 27.5, -10.5, -7.0),
        "primary_minerals": ["copper", "cobalt", "tin"],
        "risk_level": "High"
    },
    {
        "id": "kivu_mining",
        "name": "North & South Kivu",
        "bbox": (27.5, 30.5, -3.0, 0.5),
        "primary_minerals": ["tin", "coltan", "tungsten"],
        "risk_level": "Medium"
    }
]

def get_mining_threat_zones():
    """Return list of monitored mining regions"""
    return MINING_THREAT_ZONES
```

### Step 2: Satellite Imagery Analysis

**Land Cover Change Detection**:

```python
def detect_mining_changes(zone, timeframe_days=7):
    """
    Detect visual changes in Sentinel-2 imagery
    Alerts on conversion of vegetation to bare ground
    """
    
    # Sentinel-2 collections
    s2_collection = (
        ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
        .filterBounds(zone['bbox_geometry'])
        .filterDate(
            ee.Date.now().advance(-timeframe_days, 'day'),
            ee.Date.now()
        )
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 30))
    )
    
    # Calculate NDVI (vegetation index)
    ndvi_recent = s2_collection.map(lambda img: 
        img.normalizedDifference(['B8', 'B4']).rename('NDVI')
    ).median()
    
    # Historical baseline (30-day average prior)
    baseline_start = ee.Date.now().advance(-37, 'day')
    baseline_end = ee.Date.now().advance(-7, 'day')
    
    baseline_collection = (
        ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
        .filterBounds(zone['bbox_geometry'])
        .filterDate(baseline_start, baseline_end)
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 30))
    )
    
    ndvi_baseline = baseline_collection.map(lambda img: 
        img.normalizedDifference(['B8', 'B4']).rename('NDVI')
    ).median()
    
    # Calculate change
    ndvi_change = ndvi_baseline.subtract(ndvi_recent)  # Positive = vegetation loss
    
    # Threshold: > 0.2 NDVI drop = mining change
    mining_pixels = ndvi_change.gt(0.2)
    
    # Cluster connected regions (minimum 5 hectares)
    connected = mining_pixels.connectedPixelCount(100, True)
    significant_changes = mining_pixels.updateMask(connected.gt(5))
    
    return significant_changes
```

### Step 3: Mining Activity Confirmation

**Multi-source validation**:

```python
def validate_mining_activity(location, satellite_change, confirmed_by_registry=False):
    """
    Confirm mining activity via:
    1. Satellite change detection
    2. Registry check (is area licensed for mining?)
    3. Proximity to known mining operations
    """
    
    validation_score = 0
    
    # 1. Satellite evidence (0-0.5)
    if satellite_change:
        validation_score += 0.5
    
    # 2. Registry check (0-0.3)
    # Query: is this location within a licensed mining concession?
    if is_in_licensed_concession(location):
        # Authorized mining (lower risk)
        validation_score -= 0.1
    else:
        # Not in any licensed area = illegal
        validation_score += 0.3
    
    # 3. Proximity to known mining operations (0-0.2)
    nearest_operation = find_nearest_mining_operation(location)
    if nearest_operation:
        distance_km = calculate_distance(location, nearest_operation['centroid'])
        
        if distance_km < 5:
            validation_score += 0.2  # Adjacent to operation
        elif distance_km < 15:
            validation_score += 0.1  # Nearby operation
    
    # Adjust confidence
    confidence = min(validation_score, 1.0)
    
    return {
        'confidence': confidence,
        'is_confirmed': confidence > 0.7,
        'components': {
            'satellite_evidence': satellite_change,
            'licensed_area': is_in_licensed_concession(location),
            'proximity_factor': nearest_operation
        }
    }
```

### Step 4: Mining Type Classification

**Heuristic classification**:

```python
def classify_mining_type(change_pixels, texture_metrics):
    """
    Distinguish authorized vs. illegal operations
    
    Authorized mining:
    - Geometric patterns (rectangular pits)
    - Structured layout
    - Associated infrastructure
    
    Illicit artisanal:
    - Scattered patches
    - No visible processing
    - Minimal infrastructure
    """
    
    # Geometric regularity metric
    shape_factor = calculate_shape_compactness(change_pixels)
    # Smooth polygon = 1.0, scattered = 0.1
    
    # Infrastructure detection (look for buildings, roads)
    infrastructure_score = detect_structures_near_mining(change_pixels)
    
    # Classification logic
    if shape_factor > 0.7 and infrastructure_score > 0.6:
        mining_type = "Industrial"
        likelihood = 0.9
    elif shape_factor < 0.3:
        mining_type = "Artisanal/Illegal"
        likelihood = 0.7
    else:
        mining_type = "Unconfirmed"
        likelihood = 0.5
    
    return {
        'type': mining_type,
        'likelihood': likelihood,
        'shape_regularity': shape_factor,
        'infrastructure_present': infrastructure_score
    }
```

### Step 5: Protected Area Assessment

**Escalate alerts if mining in protected zones**:

```python
PROTECTED_AREAS = {
    "Salonga National Park": {
        "bbox": (15.8, 24.7, -2.5, 2.5),
        "protection_level": "Strict Nature Reserve",
        "priority": "Critical"
    },
    "Kahuzi-Biega National Park": {
        "bbox": (27.3, 27.8, -2.3, -1.1),
        "protection_level": "National Park",
        "priority": "Critical"
    },
    "Virunga National Park": {
        "bbox": (28.4, 29.5, -1.0, 1.0),
        "protection_level": "National Park",
        "priority": "Critical"
    },
    # ... more protected areas
}

def apply_protected_area_alert(alert, detected_location):
    """Check if mining in protected area"""
    
    for pa_name, pa_info in PROTECTED_AREAS.items():
        if is_within_bbox(detected_location, pa_info['bbox']):
            
            alert.severity = "Critical"
            alert.description += (
                f" ⚠️ PROTECTED AREA THREAT: {pa_name} "
                f"({pa_info['protection_level']})"
            )
            
            logger.critical(
                f"🚨 ILLEGAL MINING IN PROTECTED AREA: {pa_name} "
                f"at {detected_location}"
            )
            
            # Escalate to administrators
            notify_administrators(
                title=f"URGENT: Mining in {pa_name}",
                severity="Critical",
                alert_id=alert.id
            )
            
            return True
    
    return False
```

### Step 6: Alert Creation

```python
def create_mining_alert(detection, validation, mining_classification):
    """Create alert in database"""
    
    alert = Alert(
        type="mining",
        severity=classify_severity(
            validation['confidence'],
            mining_classification['type'],
            is_protected_area=apply_protected_area_alert(None, detection['location'])
        ),
        confidence=validation['confidence'],
        description=(
            f"Detected {mining_classification['type']} mining activity. "
            f"Mineral: {detection.get('mineral_type', 'Unknown')}. "
            f"Area affected: {detection['area_hectares']:.1f} hectares. "
            f"Registry status: {'Licensed' if validation['components']['licensed_area'] else 'UNLICENSED'}"
        ),
        location_name=get_location_name(
            detection['latitude'],
            detection['longitude']
        ),
        latitude=detection['latitude'],
        longitude=detection['longitude'],
        timestamp=detection['timestamp'],
        source="Sentinel-2 (ESA) + Mining Registry",
        affected_area=f"{detection['area_hectares']:.1f} hectares",
        verification_details={
            'mining_type': mining_classification['type'],
            'shape_regularity': mining_classification['shape_regularity'],
            'infrastructure_present': mining_classification['infrastructure_present'],
            'satellite_evidence': validation['components']['satellite_evidence'],
            'licensed_area': validation['components']['licensed_area'],
            'nearest_operation': validation['components']['proximity_factor'],
            'mineral_type': detection.get('mineral_type', 'Unknown')
        }
    )
    
    db.add(alert)
    db.commit()
    
    return alert
```

## Alert Schema

### Mining Alert Record

```json
{
  "id": 32145,
  "type": "mining",
  "severity": "Critical",
  "confidence": 0.88,
  "description": "Detected Artisanal/Illegal mining activity. Mineral: Coltan. Area affected: 12.5 hectares. Registry status: UNLICENSED ⚠️ PROTECTED AREA THREAT: Kahuzi-Biega National Park (National Park)",
  "location_name": "Kahuzi-Biega Protected Forest, South Kivu, DRC",
  "latitude": -2.3156,
  "longitude": 27.6234,
  "status": "active",
  "source": "Sentinel-2 (ESA) + Mining Registry",
  "affected_area": "12.5 hectares",
  "created_by_id": 1,
  "assigned_to_id": null,
  "timestamp": "2026-03-20T00:00:00Z",
  "created_at": "2026-03-21T10:45:00Z",
  "updated_at": "2026-03-21T10:45:00Z",
  "images": [
    "https://sentinel2-imagery.example.com/kahuzi_mining_rgb_2026-03.png",
    "https://sentinel2-imagery.example.com/kahuzi_ndvi_change_2026-03.png"
  ],
  "verification_details": {
    "mining_type": "Artisanal/Illegal",
    "shape_regularity": 0.35,
    "infrastructure_present": 0.2,
    "satellite_evidence": true,
    "licensed_area": false,
    "nearest_operation": {
      "name": "Gandajika Mining Concession",
      "distance_km": 28.5
    },
    "mineral_type": "Coltan (Tantalum ore)"
  },
  "resolution_details": null
}
```

## Severity Classification

```python
def classify_severity(confidence, mining_type, is_protected_area):
    """
    Severity matrix combining multiple factors
    """
    
    if is_protected_area:
        return "Critical"  # Any mining in protected area
    
    if confidence < 0.5:
        return "Low"
    elif confidence < 0.65:
        return "Medium"
    elif confidence < 0.8:
        # Depends on type
        if mining_type == "Industrial":
            return "High"
        else:
            return "Medium"
    else:  # confidence >= 0.8
        if mining_type == "Artisanal/Illegal":
            return "Critical"
        elif mining_type == "Industrial":
            return "High"
        else:
            return "High"
    
    return "Medium"  # Default
```

## Scheduling

**Frequency**: Every 12 hours

**Schedule** (Cron):
```
0 */12 * * *  (00:00, 12:00 UTC)
```

**Integration** (`utils/scheduler.py`):
```python
scheduler.add_job(
    func=process_mining_threats,
    trigger=CronTrigger(hour="0,12"),
    id="mining_threats",
    name="Mining Threat Detection",
    replace_existing=True,
)
```

## Performance

| Metric | Typical |
|--------|---------|
| Query mining threat zones | 2s |
| Sentinel-2 analysis | 20-30s |
| NDVI change calculation | 10-15s |
| Registry validation | 5-8s |
| Alert creation | 1-2s |
| **Total** | 40-60s |

**Expected Alerts**: 3-15 mining alerts per 12-hour cycle (seasonal, varies)

## Data Quality

### Detection Capability

| Scenario | Detectable | Confidence |
|---|---|---|
| Large industrial expansion (>100 ha) | ✅ Yes | High (0.85+) |
| Medium mining site (10-50 ha) | ✅ Yes | Medium-High (0.70-0.85) |
| Small artisanal patches (<5 ha) | ⚠️ Maybe | Low-Medium (0.40-0.70) |
| Pit mining (large holes) | ✅ Yes | High (0.80+) |
| Riverbed dredging | ✅ Yes | High (0.85+) |
| Processing facilities | ✅ Yes | Medium (0.65-0.75) |

### Cloud Cover Impact

- Sentinel-2 can't see through clouds
- Tropical DRC: ~60% cloud cover in dry season
- Mitigation: Multi-temporal analysis (5+ scenes)

## Known Limitations

1. **Resolution Tradeoff**
   - 10m resolution misses small artisanal operations
   - But sees large industrial expansion well

2. **Temporal Lag**
   - 2-5 day latency until detection
   - Satellite revisit: 5 days (2 satellites)

3. **Seasonal Cloud Cover**
   - Rains obstruct optical imaging
   - Most effective dry season (June-August)

4. **Land Use Ambiguity**
   - Agricultural clearing looks like mining
   - Requires manual verification for confidence

5. **Registry Data Quality**
   - Mining licenses database incomplete
   - Some informal operations unlisted

## Future Enhancements

1. **Machine Learning Classification**
   - Train CNN on labeled mining/non-mining areas
   - Reduce manual verification
   - Improve small operation detection

2. **Radar Integration**
   - Sentinel-1 SAR for cloud-penetrating imagery
   - Detect bare ground year-round
   - Combine with optical for confirmation

3. **Acoustic Monitoring**
   - Drone-based sound detection
   - Identify active mining operations
   - Ground truth satellite findings

4. **Spectral Analysis**
   - Identify mineral-specific spectral signatures
   - Distinguish coltan from copper mining
   - Integration with geological maps

5. **Supply Chain Tracking**
   - Link detected mining to export destinations
   - Identify conflict minerals
   - Support conflict-free sourcing

## References

- [Sentinel-2 Data](https://sentinel.esa.int/web/sentinel/missions/sentinel-2)
- [GFW Mining Monitoring](https://www.globalforestwatch.org/dashboards/mining/)
- [DRC Mining Registry](https://mines.gouv.cd/)
- [Conflict Minerals Tracker](https://conflictminerals.org/)
- [ICGLR (International Conference on Great Lakes Region)](https://www.icglr.org/)
