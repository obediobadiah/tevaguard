const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'build')));

// Mock API Routes
app.get('/api/alerts', (req, res) => {
  const alerts = [
    {
      id: 1,
      type: 'fire',
      severity: 'high',
      description: 'Active forest fire detected via satellite',
      timestamp: new Date().toISOString(),
      location: { 
        name: 'Northern Virunga Forest',
        lat: -1.6834, 
        lng: 29.2486 
      },
      status: 'active',
      source: 'NASA FIRMS'
    },
    {
      id: 2,
      type: 'deforestation',
      severity: 'medium',
      description: 'Deforestation activity detected over 5 hectares',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      location: { 
        name: 'Western Forest Border',
        lat: -1.6634, 
        lng: 29.2286 
      },
      status: 'active',
      source: 'Global Forest Watch'
    },
    {
      id: 3,
      type: 'pollution',
      severity: 'medium',
      description: 'Water pollution detected in river system',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      location: { 
        name: 'Eastern River Basin',
        lat: -1.6934, 
        lng: 29.2586 
      },
      status: 'investigating',
      source: 'Community Report'
    }
  ];
  
  res.json(alerts);
});

app.get('/api/reports', (req, res) => {
  const reports = [
    {
      id: 1,
      type: 'fire',
      description: 'Wildfire spotted in the northern section of the reserve. Approximately 2 hectares affected.',
      location: {
        name: 'Northern Virunga Reserve',
        lat: -1.6834,
        lng: 29.2486
      },
      status: 'verified',
      severity: 'high',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      reporter: 'Park Ranger'
    },
    {
      id: 2,
      type: 'deforestation',
      description: 'Illegal logging operation with heavy machinery. Multiple large trees have been cut down.',
      location: {
        name: 'Western Forest Edge',
        lat: -1.6634,
        lng: 29.2286
      },
      status: 'under_investigation',
      severity: 'medium',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      reporter: 'Local Community Member'
    },
    {
      id: 3,
      type: 'pollution',
      description: 'Chemical runoff from nearby factory flowing into the river. Water has unusual coloration and odor.',
      location: {
        name: 'Eastern River Basin',
        lat: -1.6934,
        lng: 29.2586
      },
      status: 'pending',
      severity: 'high',
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      reporter: 'Environmental Researcher'
    }
  ];
  
  res.json(reports);
});

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 