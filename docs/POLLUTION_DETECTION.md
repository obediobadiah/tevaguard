# Pollution Detection System

## Overview

TevaGuard monitors atmospheric pollution across the DRC using ESA Sentinel-5P atmospheric sensors. The system detects harmful gas concentrations (NO₂, CO, SO₂, CH₄) indicating industrial emissions, vehicle pollution, and fires.

**Data Source**: ESA Sentinel-5P (Tropospheric Monitoring Instrument - TROPOMI)  
**Update Frequency**: Every 12 hours  
**Spatial Resolution**: 5.5 km × 3.5 km at nadir  
**Detection Capability**: Day/night, cloud-transparent measurements  
**Pollutants Monitored**: NO₂, CO, SO₂, CH₄, formaldehyde (HCHO)

## System Architecture

### Sentinel-5P Satellite

**Characteristics**:
- **Orbit**: Sun-synchronous, 824 km altitude
- **Overpass Time**: Local solar noon (~13:30 local time)
- **Swath Width**: 2670 km
- **Revisit**: Daily global coverage
- **Instrument**: TROPOMI (UV, visible, NIR, SWIR spectroscopy)

**Measurements**:

| Pollutant | Wavelength | Symbol | Units | Health Threshold |
|-----------|---|---|---|---|
| Nitrogen Dioxide | UV-Vis | NO₂ | mol/m² | 100 μmol/m² (EPA) |
| Carbon Monoxide | SWIR | CO | mol/m² | 1000 μmol/m² (daily avg) |
| Sulfur Dioxide | UV-Vis | SO₂ | mol/m² | 250 ppb (1hr avg) |
| Methane | SWIR | CH₄ | ppb | 1900 ppb (baseline) |
| Formaldehyde | UV-Vis | HCHO | mol/m² | 10 ppb (health limit) |

## Processing Pipeline

**File**: `tasks/fetch_pollution_alerts.py`

### Step 1: Data Source Access

**Copernicus Data Space Ecosystem API**:

```python
SENTINEL_5P_API_URL = "https://catalogue.dataspace.copernicus.eu/odata/v1/Products"

def query_sentinel5p_data():
    """Query recent Sentinel-5P measurements for DRC"""
    
    params = {
        "$filter": (
            "Collection/Name eq 'SENTINEL-5P' AND "
            "Attributes/Attribute[Name='platformname']/Value eq 'Sentinel-5P' AND "
            "Attributes/Attribute[Name='producttype']/Value eq 'L2__NO2___' AND "
            "Attributes/Attribute[Name='processingmode']/Value eq 'NRTI' AND "
            "startswith(Name,'S5P_NRTI_L2__NO2') AND "
            "ContentDate/Start ge 2026-03-20T00:00:00.000Z AND "
            "ContentDate/Start le 2026-03-21T23:59:59.999Z"
        ),
        "$top": 100,
        "$skip": 0,
        "$orderby": "ContentDate/Start desc"
    }
    
    response = requests.get(SENTINEL_5P_API_URL, params=params, timeout=30)
    data = response.json()
    
    return data.get('value', [])
```

### Step 2: Geographic Filtering

**Problem**: Sentinel-5P data is global, we only want DRC

**Solution**: Extract DRC bounding box from pixels

```python
def get_drc_polygon():
    """Load DRC boundary"""
    url = "https://raw.githubusercontent.com/johan/world.geo.json/master/countries/COD.geo.json"
    response = requests.get(url, timeout=10)
    geojson = response.json()
    return shape(geojson['features'][0]['geometry'])

def filter_to_drc(latitude, longitude):
    """Check if coordinate is within DRC"""
    drc = get_drc_polygon()
    return drc.contains(Point(longitude, latitude))
```

### Step 3: Baseline Anomaly Detection

**Problem**: Absolute concentration thresholds vary by region and season

**Solution**: Detect anomalies relative to baseline

```python
def calculate_anomaly_score(measurement, pollutant):
    """
    Calculate how many standard deviations above baseline
    
    Baseline = 30-day rolling average
    Anomaly = (current - baseline) / stdDev(baseline)
    """
    
    baseline_data = query_historical_data(pollutant, days=30)
    
    mean = np.mean(baseline_data)
    stddev = np.std(baseline_data)
    
    z_score = (measurement - mean) / stddev
    
    # Threshold: > 2.5σ = anomaly
    is_anomaly = z_score > 2.5
    
    return {
        'z_score': z_score,
        'is_anomaly': is_anomaly,
        'severity_factor': min(z_score / 4.0, 1.0)  # Normalize to 0-1
    }
```

### Step 4: Multi-Pollutant Alert

**Single Pollutant Trigger**:

```python
NO2_THRESHOLD = 100e-5  # mol/m² (EPA standard)
CO_THRESHOLD = 1000e-5
SO2_THRESHOLD = 50e-5   # Stricter for industrial zones
HCHO_THRESHOLD = 10e-9  # ppb converted

def assess_pollution_severity(measurement, pollutant):
    """Map absolute concentration to severity"""
    
    thresholds = {
        'NO2': {
            'Low': 50e-5,
            'Medium': 75e-5,
            'High': 100e-5,
            'Critical': 150e-5
        },
        'CO': {
            'Low': 500e-5,
            'Medium': 750e-5,
            'High': 1000e-5,
            'Critical': 1500e-5
        },
        'SO2': {
            'Low': 25e-5,
            'Medium': 35e-5,
            'High': 50e-5,
            'Critical': 100e-5
        }
    }
    
    levels = thresholds.get(pollutant, {})
    
    for severity in ['Critical', 'High', 'Medium', 'Low']:
        if measurement >= levels.get(severity, 0):
            return severity
    
    return 'Low'
```

**Combined Index** (for multi-pollutant events):

```python
def calculate_air_quality_index(measurements):
    """
    AQI = 0.35*NO2_factor + 0.25*CO_factor + 0.20*SO2_factor + 0.20*HCHO_factor
    
    Each factor = (measured / threshold) normalized to 0-1
    """
    
    no2_factor = min(measurements['NO2'] / NO2_THRESHOLD, 1.0)
    co_factor = min(measurements['CO'] / CO_THRESHOLD, 1.0)
    so2_factor = min(measurements['SO2'] / SO2_THRESHOLD, 1.0)
    hcho_factor = min(measurements['HCHO'] / HCHO_THRESHOLD, 1.0)
    
    aqi = (
        0.35 * no2_factor +
        0.25 * co_factor +
        0.20 * so2_factor +
        0.20 * hcho_factor
    )
    
    return min(aqi, 1.0)  # Cap at 1.0
```

### Step 5: Source Attribution

**Heuristic approach to identify pollution source**:

```python
def attribute_pollution_source(location, pollutant_mix, severity):
    """
    Guess pollution source based on pollutant ratios
    """
    
    no2_pct = pollutant_mix.get('NO2', 0) / sum(pollutant_mix.values())
    co_pct = pollutant_mix.get('CO', 0) / sum(pollutant_mix.values())
    so2_pct = pollutant_mix.get('SO2', 0) / sum(pollutant_mix.values())
    
    # Pattern recognition
    if no2_pct > 0.4 and co_pct > 0.35:
        source_type = "Vehicle emissions"
    elif so2_pct > 0.4:
        source_type = "Industrial/mining"
    elif co_pct > 0.5:
        source_type = "Biomass/wildfire smoke"
    else:
        source_type = "Mixed emissions"
    
    return source_type
```

### Step 6: Alert Creation

```python
def create_pollution_alert(measurement, location, severity):
    """Create alert in database"""
    
    alert = Alert(
        type="pollution",
        severity=severity,
        confidence=calculate_confidence(measurement),  # 0-1
        description=(
            f"Elevated air pollution detected: "
            f"NO₂ {measurement['NO2']:.2e} mol/m², "
            f"CO {measurement['CO']:.2e} mol/m², "
            f"SO₂ {measurement['SO2']:.2e} mol/m². "
            f"Likely source: {attribute_pollution_source(location, measurement, severity)}"
        ),
        location_name=get_location_name(location['latitude'], location['longitude']),
        latitude=location['latitude'],
        longitude=location['longitude'],
        timestamp=measurement['timestamp'],
        source="ESA Sentinel-5P (TROPOMI)",
        affected_area=f"~{5.5 * 3.5:.1f} km² (1 pixel)",
        verification_details={
            'no2_mol_m2': float(measurement['NO2']),
            'co_mol_m2': float(measurement['CO']),
            'so2_mol_m2': float(measurement['SO2']),
            'hcho_ppb': float(measurement['HCHO']),
            'ch4_ppb': float(measurement['CH4']),
            'source_attribution': attribute_pollution_source(
                location, measurement, severity
            ),
            'air_quality_index': calculate_air_quality_index(measurement)
        }
    )
    
    db.add(alert)
    db.commit()
    
    return alert
```

## Alert Schema

### Pollution Alert Record

```json
{
  "id": 45678,
  "type": "pollution",
  "severity": "High",
  "confidence": 0.82,
  "description": "Elevated air pollution detected: NO₂ 1.25e-04 mol/m², CO 9.85e-04 mol/m², SO₂ 6.35e-05 mol/m². Likely source: Industrial/mining",
  "location_name": "Kolwezi Mining District, Katanga Province, DRC",
  "latitude": -10.7156,
  "longitude": 25.4736,
  "status": "active",
  "source": "ESA Sentinel-5P (TROPOMI)",
  "affected_area": "19.25 km² (1 pixel)",
  "created_by_id": 1,
  "assigned_to_id": null,
  "timestamp": "2026-03-21T13:30:00Z",
  "created_at": "2026-03-21T15:00:00Z",
  "updated_at": "2026-03-21T15:00:00Z",
  "images": [
    "https://s5p.example.com/no2_kolwezi_2026-03-21.png",
    "https://s5p.example.com/co_kolwezi_2026-03-21.png"
  ],
  "verification_details": {
    "no2_mol_m2": 0.000125,
    "co_mol_m2": 0.000985,
    "so2_mol_m2": 0.0000635,
    "hcho_ppb": 5.2,
    "ch4_ppb": 1872,
    "source_attribution": "Industrial/mining",
    "air_quality_index": 0.68
  },
  "resolution_details": null
}
```

## Pollutant Interpretation Guide

### Nitrogen Dioxide (NO₂)

**Sources**:
- Vehicle emissions (dominant)
- Industrial facilities
- Power plants
- Biomass burning

**Health Effects**:
- 100 ppb (5-min avg): Respiratory irritation
- 500+ ppb: Severe respiratory distress
- Chronic: Reduced lung function

**Seasonal Pattern**: Higher in dry season (traffic, heating)

### Carbon Monoxide (CO)

**Sources**:
- Incomplete combustion (vehicles, generators)
- Biomass burning (widespread in DRC)
- Industrial processes
- Wildfires

**Health Effects**:
- Binds to hemoglobin
- Reduces oxygen delivery to organs
- Chronic: Cardiovascular impacts

**Detection**: CO is difficult to detect from space (weak signal)

### Sulfur Dioxide (SO₂)

**Sources**:
- **Primary**: Copper/cobalt mining (DRC specialization)
- Metal smelting
- Coal/fuel oil combustion
- Volcanic emissions (rare in DRC)

**Health Effects**:
- 100 ppb (10-min avg): Bronchoconstriction
- Vulnerable: Asthmatics, children
- Chronic: Respiratory disease

**Geographic Hotspots**: Katanga (mining), Kinshasa (diesel generators)

### Methane (CH₄)

**Sources**:
- Wetlands (Congo Basin is major CH₄ source)
- Oil/gas extraction
- Livestock
- Landfills
- Coal mining

**Climate Impact**: 25-28x more potent than CO₂ over 100 years

### Formaldehyde (HCHO)

**Sources**:
- Biomass burning (significant in DRC dry season)
- Secondary formation from VOC oxidation
- Industrial emissions
- Vehicle exhaust

**Health Effects**:
- Irritant to eyes, nose, throat
- Classified as probable human carcinogen
- 10 ppb: 4-hour exposure limit

## Scheduling

**Frequency**: Every 12 hours

**Schedule** (Cron):
```
0 */12 * * *  (00:00, 12:00 UTC)
```

**Integration** (`utils/scheduler.py`):
```python
scheduler.add_job(
    func=fetch_pollution_alerts,
    trigger=CronTrigger(hour="0,12"),
    id="sentinel5p_pollution",
    name="Sentinel-5P Pollution Monitoring",
    replace_existing=True,
)
```

## Performance

| Metric | Typical |
|--------|---------|
| API query | 5-8s |
| Data extraction (DRC pixels) | 3-5s |
| Baseline calculation | 10-15s |
| Alert creation | 1-2s |
| Reverse geocoding | 2-3s |
| **Total** | 25-35s |

**Expected Alerts**: 5-20 pollution alerts per 12-hour cycle (variable by season)

## Data Quality Characteristics

### Accuracy & Precision

| Metric | Value | Notes |
|---|---|---|
| Geolocation accuracy | ±5-10 km | Along-track: better, cross-track: worse |
| Measurement precision | ±5-10% | Depends on pollutant, cloud cover |
| Sensitivity | Sub-ppb | One of most sensitive space instruments |
| Temporal resolution | 1-2 days | Global daily coverage |

### Cloud Sensitivity

**Advantage**: Sentinel-5P measures through clouds (UV absorption method)
**Disadvantage**: Thick clouds increase uncertainty (20-30%)

### Seasonal Variability

| Season | Characteristics |
|---|---|
| **Dry Season (Jun-Sep)** | ⬆️ Higher NO₂, CO (biomass burning) |
| **Wet Season (Oct-May)** | ⬇️ Lower pollution (rain washes out), higher CH₄ |

## Known Limitations

1. **Coarse Spatial Resolution**: 5.5 km × 3.5 km
   - Can't pinpoint exact pollution source
   - Mixing of nearby sources

2. **Single Daily Overpass**
   - Misses transient pollution plumes
   - Mitigation: Interpolate from model time series (future)

3. **Long Chemical Lifetime**
   - NO₂ lifetime ~few hours (good for point source)
   - CO lifetime ~months (poor for point source)
   - SO₂ lifetime ~weeks (moderate)

4. **Background Variability**
   - Ocean color affects retrievals
   - Surface reflectance variability
   - Requires careful QA/QC

## Future Enhancements

1. **Real-Time Integration**
   - Subscribe to daily S5P data streams
   - Push notifications for critical events
   - Mobile app integration

2. **Forecast Integration**
   - Combine with CAMS (Copernicus Atmosphere Monitoring Service) forecasts
   - Predict pollution trajectory
   - Alert downstream regions

3. **Source Apportionment**
   - Machine learning to identify specific sources
   - Distinguish vehicle emissions from mining
   - Estimate % contribution per sector

4. **Health Impact Modeling**
   - Estimate exposed population
   - Calculate DALYs (Disability-Adjusted Life Years)
   - Track cumulative health burden

5. **Industrial Compliance**
   - Track emission trends for mining operations
   - Automated notifications for exceedances
   - Dashboard for regulatory agencies

## References

- [ESA Sentinel-5P](https://sentinel.esa.int/web/sentinel/missions/sentinel-5p)
- [TROPOMI Instrument](https://sentinel.esa.int/web/sentinel/technical-guides/sentinel-5p/tropomi)
- [Copernicus Data Space](https://dataspace.copernicus.eu/)
- [CAMS Air Quality](https://atmosphere.copernicus.eu/air-quality)
- [WHO Air Quality Guidelines](https://www.who.int/publications/i/item/9789089056016)
