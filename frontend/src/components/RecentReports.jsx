import React from 'react';
import { 
  MdWarning, 
  MdLocalFireDepartment, 
  MdOutlineForest, 
  MdWater, 
  MdWbSunny, 
  MdPets,
  MdPerson,
  MdLocationOn,
  MdOutlineCalendarToday,
  MdOutlineReportProblem
} from 'react-icons/md';

const RecentReports = () => {
  // Mock data for recent reports
  const reports = [
    {
      id: 1,
      type: 'deforestation',
      description: 'Logging activity observed near protected forest boundary',
      location: 'Eastern Virunga National Park',
      submittedBy: 'Park Ranger',
      timestamp: '2023-07-14T15:30:00Z',
      status: 'investigating',
      imageUrl: 'https://images.unsplash.com/photo-1601325979883-steadlast85?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80'
    },
    {
      id: 2,
      type: 'pollution',
      description: 'Chemical waste dumping in river tributary',
      location: 'Rutshuru River',
      submittedBy: 'Local Resident',
      timestamp: '2023-07-13T09:45:00Z',
      status: 'confirmed',
      imageUrl: 'https://images.unsplash.com/photo-1620286708978-2424a860132c?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80'
    },
    {
      id: 3,
      type: 'fire',
      description: 'Small fire spotted in grassland area',
      location: 'Southern Virunga',
      submittedBy: 'Volunteer',
      timestamp: '2023-07-12T18:20:00Z',
      status: 'resolved',
      imageUrl: 'https://images.unsplash.com/photo-1567774848-4c9ed9300b11?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80'
    }
  ];

  const getStatusClass = (status) => {
    switch (status) {
      case 'investigating': return 'bg-warning/10 text-warning';
      case 'confirmed': return 'bg-error/10 text-error';
      case 'resolved': return 'bg-success/10 text-success';
      default: return 'bg-gray-100 text-text-light';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'fire': 
        return <MdLocalFireDepartment className="text-error text-xl" />;
      case 'deforestation': 
        return <MdOutlineForest className="text-warning text-xl" />;
      case 'pollution': 
        return <MdWater className="text-info text-xl" />;
      case 'drought': 
        return <MdWbSunny className="text-warning text-xl" />;
      case 'poaching':
        return <MdPets className="text-secondary text-xl" />;
      default: 
        return <MdWarning className="text-warning text-xl" />;
    }
  };

  return (
    <div className="space-y-4">
      {reports.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-40 text-text-light">
          <MdOutlineReportProblem className="text-3xl mb-2 opacity-30" />
          <p>No recent reports</p>
        </div>
      ) : (
        reports.map((report) => (
          <div key={report.id} className="bg-white border border-border rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
            <div className="flex">
              {/* Optional thumbnail image */}
              {report.imageUrl && (
                <div className="hidden md:block w-24 h-auto bg-cover bg-center" style={{ backgroundImage: `url(${report.imageUrl})` }}></div>
              )}
              
              {/* Content */}
              <div className="flex-1 p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div className="p-2 bg-gray-50 rounded-lg mr-3">
                      {getTypeIcon(report.type)}
                    </div>
                    <div>
                      <h4 className="font-medium capitalize">{report.type}</h4>
                      <p className="text-text-light text-sm">{report.description}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusClass(report.status)}`}>
                    {report.status}
                  </span>
                </div>
                
                <div className="flex flex-wrap text-xs text-text-light">
                  <div className="mr-4 flex items-center">
                    <MdLocationOn className="mr-1" />
                    {report.location}
                  </div>
                  <div className="mr-4 flex items-center">
                    <MdPerson className="mr-1" />
                    {report.submittedBy}
                  </div>
                  <div className="flex items-center">
                    <MdOutlineCalendarToday className="mr-1" />
                    {new Date(report.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              </div>
              
              {/* Accent bar for status */}
              <div className={`w-1 ${
                report.status === 'investigating' ? 'bg-warning' : 
                report.status === 'confirmed' ? 'bg-error' : 
                report.status === 'resolved' ? 'bg-success' : 'bg-gray-300'
              }`}></div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default RecentReports; 