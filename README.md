# 🌿 TevaGuard

**Defending Nature Through Open Data**

TevaGuard is an open-source ecosystem monitoring and protection platform. Its core goal is to visualize, track, and protect ecosystems through open environmental data, real-time alerts, and community reporting — all powered by free technologies and data sources.

## Features

- Interactive ecosystem maps (displaying forests, water bodies, protected zones)
- Real-time alerts for environmental threats (e.g., fires, deforestation, droughts)
- A mechanism for users to report environmental threats
- Educational content and insights on biodiversity and ecosystem health
- Exclusive use of open data and open-source tools

## Tech Stack

- **Frontend:** React with Leaflet for interactive maps
- **Backend:** FastAPI (Python) with PostgreSQL/PostGIS for spatial data
- **Data Sources:** Integration with open data sources like NASA, Global Forest Watch, OpenStreetMap, GBIF, and UNEP
- **Hosting Strategy:** Designed for free hosting services such as Vercel, Render, or Supabase
- **User Authentication:** Firebase Auth (free tier) or simple JWT

## Project Structure

```
tevaguard/
│   ├── main.py                      # FastAPI app serving static frontend
│   ├── requirements.txt             # Python dependencies
│   └── static/                      # React build files (populated by frontend build)
└── frontend/
    ├── package.json                 # React app dependencies + build config
    ├── public/                      # Static assets
    └── src/
        ├── index.js                 # React entry point
        ├── App.jsx                  # Main React component with routing
        ├── index.css                # Global CSS styles
        ├── components/              # Reusable components
        │   ├── AlertSummary.jsx     # Alert summary component
        │   ├── RecentReports.jsx    # Recent reports component
        │   ├── Sidebar.jsx          # Sidebar navigation component
        │   ├── StatCard.jsx         # Statistics card component
        │   └── Topbar.jsx           # Top navigation bar component
        ├── contexts/                # React context providers
        │   └── AuthContext.jsx      # Authentication context
        ├── layouts/                 # Layout components
        │   └── DashboardLayout.jsx  # Dashboard layout with sidebar and topbar
        └── pages/                   # Page components
            ├── Alerts.jsx           # Alerts page
            ├── Dashboard.jsx        # Dashboard page
            ├── Education.jsx        # Educational resources page
            ├── LandingPage.jsx      # Landing/home page
            ├── Map.jsx              # Interactive map page
            ├── NotFound.jsx         # 404 page
            ├── Reports.jsx          # Report threats page
            ├── features.css         # CSS for feature pages
            ├── landing.css          # CSS for landing page
            └── pages.css            # CSS for other pages
```

## Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup

1. Navigate to the project root directory:
   ```
   cd tevaguard
   ```

2. Create and activate a virtual environment (optional but recommended):
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install Python dependencies:
   ```
   pip install -r requirements.txt
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install Node.js dependencies:
   ```
   npm install
   # or
   yarn install
   ```

3. Build the frontend:
   ```
   npm run build
   # or
   yarn build
   ```
   This will automatically copy the build files to the `../static` directory.

### Running the Application

1. From the project root directory, run:
   ```
   python main.py
   ```

2. Access the application at `http://localhost:8000`

## Development Mode

To run the application in development mode:

1. Start the backend server:
   ```
   cd tevaguard
   python main.py
   ```

2. In a separate terminal, start the frontend development server:
   ```
   cd tevaguard/frontend
   npm start
   # or
   yarn start
   ```

3. The frontend will be available at `http://localhost:3000` and will proxy API requests to the backend at `http://localhost:8000`.

## Features Guide

### Landing Page
The landing page provides an overview of TevaGuard's mission and features. Visitors can learn about the platform's capabilities and sign in to access the dashboard.

### Dashboard
The dashboard displays key statistics and recent alerts and reports. It provides quick access to all platform features.

### Interactive Map
The interactive map visualizes environmental data, including protected areas and environmental alerts. Users can toggle different layers and view detailed information about each feature.

### Alerts
The alerts page displays real-time environmental alerts, such as fires, deforestation, droughts, and pollution events. Users can filter and sort alerts based on various criteria.

### Report Threats
Users can report environmental threats they observe through a form that includes location selection on a map, severity assessment, and image uploads.

### Educational Resources
The education section provides articles and resources on biodiversity, ecosystems, environmental threats, conservation strategies, and ways to get involved.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details. 