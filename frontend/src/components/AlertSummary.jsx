import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MdWarning,
  MdLocalFireDepartment,
  MdOutlineForest,
  MdWater,
  MdPets,
  MdOutlineCalendarToday,
  MdNavigateNext,
  MdLocationOn
} from 'react-icons/md';
import { alertAPI } from '../utils/api';
import { useTranslation } from 'react-i18next';

// Helper: resolve JSONB field from DB (may be { en: '...', fr: '...' } or plain string)
        const getTranslated = (val, langCode = window?.localStorage?.getItem('i18nextLng')?.split('-')[0] || 'en') => {
    if (!val || val === 'null' || val === 'undefined') return '';
    if (typeof val === 'string') {
      if (val === '{"en": "", "fr": ""}' || val === '{"en":"","fr":""}') return '';
      try {
        const parsed = JSON.parse(val);
        if (!parsed) return '';
        if (typeof parsed === 'object') {
            const translated = parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
            return (translated && translated.trim && translated.trim() !== '') ? translated : '';
        }
        return parsed;
      } catch (e) {
        return val.trim() !== '' ? val : '';
      }
    }
    if (typeof val === 'object') {
        const translated = val[langCode] || val['en'] || Object.values(val)[0];
        return (translated && translated.trim && translated.trim() !== '') ? translated : '';
    }
    return val;
  };

const AlertSummary = ({ initialAlerts }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';

  const [alerts, setAlerts] = useState(initialAlerts || []);
  const [loading, setLoading] = useState(!initialAlerts);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialAlerts && initialAlerts.length > 0) {
      setAlerts(initialAlerts);
      setLoading(false);
      return;
    }

    const fetchAlerts = async () => {
      try {
        setLoading(true);
        try {
          const response = await alertAPI.getAlerts({ limit: 5, sort_by: 'timestamp', sort_order: 'desc' });
          if (Array.isArray(response.data)) {
            setAlerts(response.data);
          } else if (response.data?.items) {
            setAlerts(response.data.items);
          } else {
            setAlerts([]);
          }
        } catch (err) {
          console.error("Failed to fetch alerts:", err);
          setAlerts([]);
        }
      } catch (err) {
        setError(t('common.error_loading'));
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, [initialAlerts]);

  const severityConfig = {
    high: { bg: 'rgba(211,47,47,0.1)', color: '#d32f2f', border: 'rgba(211,47,47,0.2)', dot: '#d32f2f' },
    medium: { bg: 'rgba(255,152,0,0.1)', color: '#ff9800', border: 'rgba(255,152,0,0.2)', dot: '#ff9800' },
    low: { bg: 'rgba(33,150,243,0.1)', color: '#2196f3', border: 'rgba(33,150,243,0.2)', dot: '#2196f3' },
  };

  const getAlertTypeIcon = (type) => {
    const map = {
      fire: <MdLocalFireDepartment style={{ color: '#d32f2f' }} />,
      deforestation: <MdOutlineForest style={{ color: '#ff9800' }} />,
      pollution: <MdWater style={{ color: '#2196f3' }} />,
      poaching: <MdPets style={{ color: 'var(--secondary)' }} />,
      inland_fishing_risk: <MdWater style={{ color: '#2196f3' }} />,
      coastal_fishing: <MdWater style={{ color: '#0288d1' }} />,
      mining: <MdWarning style={{ color: '#ff6f00' }} />,
    };
    return map[type] || <MdWarning style={{ color: '#ff9800' }} />;
  };

  const getTypeBg = (type) => {
    const map = {
      fire: 'rgba(211,47,47,0.08)',
      deforestation: 'rgba(255,152,0,0.08)',
      pollution: 'rgba(33,150,243,0.08)',
      poaching: 'rgba(255,152,0,0.08)',
      inland_fishing_risk: 'rgba(33,150,243,0.08)',
      coastal_fishing: 'rgba(2,136,209,0.08)',
      mining: 'rgba(255,111,0,0.08)',
    };
    return map[type] || 'rgba(0,0,0,0.06)';
  };

  // Translate raw alert type key → human-readable label
  const getTypeLabel = (type) => {
    const key = `alerts_page.types.${type}`;
    const translated = t(key);
    // If key not found, i18next returns the key itself — fallback to formatting
    if (translated === key) {
      return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    }
    return translated;
  };

  const getSeverityLabel = (severity) => t(`alerts_page.severity.${severity}`, { defaultValue: severity });

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse h-20 rounded-2xl" style={{ background: 'var(--muted)' }}></div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center rounded-3xl" style={{ background: 'rgba(211,47,47,0.05)', border: '1px solid rgba(211,47,47,0.15)' }}>
        <MdWarning className="text-3xl mb-2 mx-auto" style={{ color: '#d32f2f' }} />
        <p className="font-bold text-sm" style={{ color: '#d32f2f' }}>{error}</p>
      </div>
    );
  }

  if (!alerts || !Array.isArray(alerts) || alerts.length === 0) {
    return (
      <div className="p-12 text-center rounded-3xl" style={{ background: 'var(--muted)', border: '1px dashed var(--border)' }}>
        <MdOutlineForest className="text-5xl mb-4 mx-auto" style={{ color: 'var(--muted-foreground)' }} />
        <p className="text-base font-semibold" style={{ color: 'var(--muted-foreground)' }}>{t('dashboard.ecosystem_stable')}</p>
        <p className="text-sm" style={{ color: 'var(--muted-foreground)', opacity: 0.6 }}>{t('dashboard.no_recent_alerts')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => {
        const sev = severityConfig[alert.severity] || severityConfig.low;
        const description = getTranslated(alert.description, lang);
        const locationName = getTranslated(alert.location_name, lang) || getTranslated(alert.region, lang);

        return (
          <Link
            to={`/alerts/${alert.id}`}
            key={alert.id}
            className="block no-underline group"
          >
            <div
              className="flex items-center gap-4 p-4 rounded-2xl transition-all duration-300"
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = sev.color;
                e.currentTarget.style.boxShadow = `0 4px 20px ${sev.bg}`;
                e.currentTarget.style.transform = 'translateX(4px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateX(0)';
              }}
            >
              {/* Icon */}
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                style={{ background: getTypeBg(alert.type) }}
              >
                {getAlertTypeIcon(alert.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <h4 className="text-sm font-black capitalize font-display truncate"
                    style={{ color: 'var(--foreground)' }}>
                    {getTypeLabel(alert.type)}
                    {locationName && (
                      <span style={{ color: 'var(--muted-foreground)', fontWeight: 600 }}>
                        {' · '}{locationName}
                      </span>
                    )}
                  </h4>
                  <span
                    className="flex-shrink-0 text-[9px] px-2 py-0.5 rounded-lg font-black uppercase tracking-widest border"
                    style={{ background: sev.bg, color: sev.color, borderColor: sev.border }}
                  >
                    {getSeverityLabel(alert.severity)}
                  </span>
                </div>
                <p className="text-xs line-clamp-1 mb-2" style={{ color: 'var(--muted-foreground)' }}>
                  {description}
                </p>
                <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--muted-foreground)' }}>
                  <div className="flex items-center gap-1">
                    <MdOutlineCalendarToday className="text-sm" />
                    {new Date(alert.timestamp).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  {locationName && (
                    <div className="flex items-center gap-1 border-l pl-3 ml-1" style={{ borderColor: 'var(--border)' }}>
                      <MdLocationOn className="text-sm" />
                      {locationName}
                    </div>
                  )}
                </div>
              </div>

              {/* Arrow */}
              <MdNavigateNext
                className="text-2xl flex-shrink-0 transition-all duration-300 group-hover:translate-x-1"
                style={{ color: 'var(--muted-foreground)' }}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default AlertSummary;