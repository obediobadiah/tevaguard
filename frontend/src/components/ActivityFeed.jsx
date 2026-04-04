import React from 'react';
import {
  MdNotifications,
  MdUpload,
  MdSync,
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ActivityFeed = ({ initialActivities }) => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';

  const formatTime = (timestamp) => {
    if (!timestamp) return t('common.just_now', { defaultValue: 'Just now' });
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return t('common.just_now', { defaultValue: 'Just now' });
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ${t('common.ago', { defaultValue: 'ago' })}`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ${t('common.ago', { defaultValue: 'ago' })}`;
    return date.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'short', day: 'numeric' });
  };

  const translateDescription = (description) => {
    if (!description) return '';
    let parsedDescription = description;
    if (typeof description === 'string' && description.startsWith('{')) {
      try {
        const parsed = JSON.parse(description);
        parsedDescription = parsed[lang] || parsed['en'] || Object.values(parsed)[0] || description;
      } catch (e) {
        // Not JSON
      }
    } else if (typeof description === 'object') {
      parsedDescription = description[lang] || description['en'] || Object.values(description)[0] || '';
    }

    if (typeof parsedDescription !== 'string') return parsedDescription;

    // Replace "inland_fishing_risk" → translated type label inline
    return parsedDescription.replace(/([a-z_]+_risk|inland_fishing_risk|coastal_fishing|deforestation|poaching|fire|pollution|mining)/g, (match) => {
      const key = `alerts_page.types.${match}`;
      const translated = t(key);
      return translated === key ? match.replace(/_/g, ' ') : translated;
    });
  };

  const getActivities = () => {
    if (!initialActivities || initialActivities.length === 0) return [];

    return initialActivities.map(activity => {
      let color = '#2196f3';
      let bg = 'rgba(33,150,243,0.1)';
      let icon = <MdSync />;

      if (activity.type === 'alert') {
        color = activity.severity === 'high' ? '#d32f2f' : '#ff9800';
        bg = activity.severity === 'high' ? 'rgba(211,47,47,0.1)' : 'rgba(255,152,0,0.1)';
        icon = <MdNotifications />;
      } else if (activity.type === 'user') {
        color = '#528540';
        bg = 'rgba(82,133,64,0.1)';
        icon = <MdUpload />;
      }

      return {
        id: activity.id,
        type: activity.type,
        user: activity.user,
        description: translateDescription(activity.description),
        time: formatTime(activity.timestamp),
        color,
        bg,
        icon
      };
    });
  };

  const activities = getActivities();

  // Translate activity type badge label
  const getTypeLabel = (type) => {
    const map = {
      alert: t('common.alerts', { defaultValue: 'Alert' }),
      user: t('common.user', { defaultValue: 'User' }),
      system: t('common.system', { defaultValue: 'System' }),
    };
    return map[type] || type;
  };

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
          {t('dashboard.recent_activity')}
        </h3>
        <span className="text-[10px] font-black text-primary bg-primary/10 px-2 py-0.5 rounded-lg uppercase tracking-wider">
          {activities.length} {t('common.total', { defaultValue: 'Updates' })}
        </span>
      </div>

      {/* List */}
      <div className="divide-y divide-border/30">
        {activities.length === 0 ? (
          <div className="p-8 text-center text-sm font-semibold text-muted-foreground">
            {t('dashboard.no_activity')}
          </div>
        ) : (
          activities.map((activity) => (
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
                      {getTypeLabel(activity.type)}
                    </span>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      {activity.time}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-4 bg-gray-50/80 text-center border-t border-border/50">
        <button onClick={() => navigate('/activities')} className="text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:text-primary-dark transition-all duration-300">
          {t('topbar.view_all_updates')}
        </button>
      </div>
    </div>
  );
};

export default ActivityFeed;