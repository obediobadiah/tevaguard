import React from 'react';
import {
  MdNotifications,
  MdUpload,
  MdSync,
  MdEdit,
  MdOutlineCheckCircle,
  MdOutlineSettings
} from 'react-icons/md';

const ActivityFeed = () => {
  // Mock activity data
  const activities = [
    {
      id: 1,
      type: 'alert',
      description: 'New deforestation alert detected in Virunga National Park',
      time: '10 minutes ago',
      color: '#d32f2f',
      bg: 'rgba(211,47,47,0.1)',
      icon: <MdNotifications />
    },
    {
      id: 2,
      type: 'user',
      user: 'Maria Chen',
      description: 'Submitted a new field report',
      time: '45 minutes ago',
      color: '#528540',
      bg: 'rgba(82,133,64,0.1)',
      icon: <MdUpload />
    },
    {
      id: 3,
      type: 'system',
      description: 'Satellite imagery update completed',
      time: '2 hours ago',
      color: '#2196f3',
      bg: 'rgba(33,150,243,0.1)',
      icon: <MdSync />
    }
  ];

  return (
    <div className="rounded-[2rem] overflow-hidden transition-all duration-300"
      style={{
        background: 'white',
        border: '1px solid var(--border)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
      }}>
      {/* Header */}
      <div className="p-6 border-b border-border/50 flex justify-between items-center bg-gray-50/50">
        <h3 className="text-sm font-black uppercase tracking-widest text-foreground m-0 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
          Activity Feed
        </h3>
        <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-0.5 rounded-lg uppercase tracking-wider">
          {activities.length} Updates
        </span>
      </div>

      {/* List */}
      <div className="divide-y divide-border/30">
        {activities.map((activity) => (
          <div key={activity.id} className="p-5 hover:bg-gray-50 transition-colors group cursor-pointer">
            <div className="flex gap-4">
              {/* Icon */}
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-sm transition-transform duration-300 group-hover:scale-110"
                style={{ background: activity.bg, color: activity.color }}>
                {activity.icon}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <p className="text-sm font-bold text-foreground leading-snug pr-4">
                    {activity.user && (
                      <span style={{ color: 'var(--primary)' }}>{activity.user} </span>
                    )}
                    {activity.description}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg"
                    style={{ color: activity.color, background: `${activity.color}15` }}>
                    {activity.type}
                  </span>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    {activity.time}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 bg-gray-50/80 text-center border-t border-border/50">
        <button className="text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:text-primary-dark transition-all duration-300">
          View All Network Activity
        </button>
      </div>
    </div>
  );
};

export default ActivityFeed;