# TevaGuard API Endpoints

## Authentication Endpoints
- `POST /api/auth/login` - Login to get access token
- `POST /api/auth/register` - Register a new user
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update current user profile

## Alert Endpoints
- `GET /api/alerts` - List all alerts with filtering options
- `POST /api/alerts` - Create a new alert
- `GET /api/alerts/{alert_id}` - Get a specific alert
- `PUT /api/alerts/{alert_id}` - Update an alert
- `DELETE /api/alerts/{alert_id}` - Delete an alert
- `PATCH /api/alerts/{alert_id}/status` - Update alert status

## Map Endpoints
- `GET /api/map/layers` - Get available map layers
- `GET /api/map/protected-areas` - Get GeoJSON of protected areas
- `GET /api/map/alerts` - Get GeoJSON of alerts

## Report Endpoints
- `GET /api/reports` - Get available report templates
- `POST /api/reports` - Generate a new report
- `GET /api/reports/statistics` - Get environmental statistics

## Additional Endpoints
- `GET /api/health` - API health check
- `GET /api` - API root information

## Protected Areas
- `GET /api/protected-areas` - List all protected areas
- `GET /api/protected-areas/{area_id}` - Get specific protected area
- `POST /api/protected-areas` - Create a new protected area (admin only)
- `PUT /api/protected-areas/{area_id}` - Update a protected area (admin only)
- `DELETE /api/protected-areas/{area_id}` - Delete a protected area (admin only)
- `GET /api/protected-areas/geojson/all` - Get all protected areas as GeoJSON

## Documentation
- `/docs` - Swagger UI documentation
- `/redoc` - ReDoc documentation 