import React from 'react';
import { 
  MdNotifications, 
  MdPerson, 
  MdUpload, 
  MdEdit, 
  MdOutlineCheckCircle, 
  MdOutlineSettings, 
  MdSync 
} from 'react-icons/md';

const ActivityFeed = () => {
  // Mock activity data
  const activities = [
    {
      id: 1,
      type: 'alert',
      description: 'New deforestation alert detected in Virunga National Park',
      time: '10 minutes ago',
      icon: <MdNotifications className="text-error" />
    },
    {
      id: 2,
      type: 'user',
      user: 'Maria Chen',
      description: 'Submitted a new field report',
      time: '45 minutes ago',
      icon: <MdUpload className="text-primary" />
    },
    {
      id: 3,
      type: 'system',
      description: 'Satellite imagery update completed',
      time: '2 hours ago',
      icon: <MdSync className="text-info" />
    }
    // {
    //   id: 4,
    //   type: 'user',
    //   user: 'John Kamau',
    //   description: 'Updated monitoring parameters for Amazon region',
    //   time: '3 hours ago',
    //   icon: <MdEdit className="text-secondary" />
    // },
    // {
    //   id: 5,
    //   type: 'alert',
    //   description: 'Water quality alert resolved in Great Lakes region',
    //   time: '5 hours ago',
    //   icon: <MdOutlineCheckCircle className="text-success" />
    // },
    // {
    //   id: 6,
    //   type: 'system',
    //   description: 'System maintenance scheduled for tomorrow',
    //   time: '1 day ago',
    //   icon: <MdOutlineSettings className="text-warning" />
    // }
  ];

  const getActivityIcon = (activity) => {
    if (activity.icon) {
      return (
        <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center">
          {activity.icon}
        </div>
      );
    }
    
    if (activity.type === 'user') {
      return (
        <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center text-white">
          <MdPerson />
        </div>
      );
    }
    
    return (
      <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center">
        <MdNotifications className="text-text-light" />
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-4 border-b border-border flex justify-between items-center">
        <h3 className="font-medium text-primary">Recent Activity</h3>
        <span className="text-xs text-text-light bg-background px-2 py-1 rounded-full">
          {activities.length} activities
        </span>
      </div>
      
      <div className="divide-y divide-border">
        {activities.map((activity) => (
          <div key={activity.id} className="p-4 hover:bg-background/30 transition-colors">
            <div className="flex">
              {getActivityIcon(activity)}
              
              <div className="ml-3 flex-1">
                <div className="flex justify-between">
                  <p className="text-sm font-medium">
                    {activity.user && (
                      <span className="text-primary">{activity.user} </span>
                    )}
                    {activity.description}
                  </p>
                  <span className="text-xs text-text-light whitespace-nowrap ml-2">
                    {activity.time}
                  </span>
                </div>
                
                <div className="mt-1 flex items-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activity.type === 'alert' ? 'bg-error/10 text-error' :
                    activity.type === 'user' ? 'bg-primary/10 text-primary' :
                    'bg-info/10 text-info'
                  }`}>
                    {activity.type}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-3 border-t border-border text-center">
        <button className="text-sm text-primary hover:underline">
          View All Activities
        </button>
      </div>
    </div>
  );
};

export default ActivityFeed; 