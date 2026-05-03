import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MdWarning,
  MdOutlineForest,
  MdPerson,
  MdLocationOn,
  MdOutlineCalendarToday,
  MdOutlineReportProblem,
  MdChevronRight,
  MdInsertDriveFile
} from 'react-icons/md';
import { reportAPI } from '../utils/api';
import { useTranslation } from 'react-i18next';

// Helper: resolve JSONB field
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

const RecentReports = ({ initialReports }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';

  const [reports, setReports] = useState(initialReports || []);
  const [loading, setLoading] = useState(!initialReports);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialReports && initialReports.length > 0) {
      setReports(initialReports.slice(0, 3));
      setLoading(false);
      return;
    }

    const fetchReports = async () => {
      try {
        setLoading(true);
        try {
          const response = await reportAPI.listReports();
          if (Array.isArray(response.data)) {
            setReports(response.data.slice(0, 3));
          } else if (response.data && typeof response.data === 'object') {
            const data = response.data.items || response.data.reports || response.data.data;
            if (Array.isArray(data)) {
              setReports(data.slice(0, 3));
            } else {
              setReports([]);
            }
          } else {
            setReports([]);
          }
        } catch (err) {
          console.error("Failed to fetch reports:", err);
          setReports([]);
        }
        setError(null);
      } catch (err) {
        setError(t('common.error_loading'));
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [initialReports]);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'processing': return { bg: 'rgba(255,152,0,0.1)',   color: '#ff9800', border: 'rgba(255,152,0,0.2)' };
      case 'completed':  return { bg: 'rgba(76,175,80,0.1)',   color: '#4caf50', border: 'rgba(76,175,80,0.2)' };
      case 'failed':     return { bg: 'rgba(211,47,47,0.1)',   color: '#d32f2f', border: 'rgba(211,47,47,0.2)' };
      default:           return { bg: 'rgba(0,0,0,0.05)',      color: '#666',    border: 'rgba(0,0,0,0.1)' };
    }
  };

  const getStatusLabel = (status) => {
    const map = {
      completed:  t('reports_page.status.finished'),
      processing: t('reports_page.status.preparing'),
      failed:     t('reports_page.status.failed'),
    };
    return map[status] || status;
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'monthly_summary':  return <MdInsertDriveFile />;
      case 'area_analysis':    return <MdLocationOn />;
      case 'alert_trends':     return <MdOutlineReportProblem />;
      case 'ecosystem_health': return <MdOutlineForest />;
      default:                 return <MdInsertDriveFile />;
    }
  };

  const getTypeLabel = (type) => {
    const key = `report_templates.${type}`;
    const translated = t(key);
    if (translated === key) return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    return translated;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse h-20 rounded-2xl bg-gray-100"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center rounded-3xl bg-red-50 border border-red-100">
        <MdWarning className="text-3xl mb-2 mx-auto text-red-500" />
        <p className="font-bold text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!Array.isArray(reports) || reports.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-gray-50 border border-dashed border-gray-200">
          <MdOutlineReportProblem className="text-4xl mb-3 mx-auto text-gray-400" />
          <p className="text-sm font-semibold text-gray-500">{t('dashboard.no_reports')}</p>
        </div>
      ) : (
        reports.map((report) => {
          const status = getStatusConfig(report.status);
          const title = getTranslated(report.title, lang) || getTypeLabel(report.report_type);
          const description = getTranslated(report.description, lang);

          return (
            <Link to={`/reports/${report.id}`} key={report.id} className="block no-underline group transition-all duration-300">
              <div
                className="flex items-center gap-5 p-5 rounded-2xl transition-all duration-300"
                style={{ background: 'white', border: '1px solid var(--border)' }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.boxShadow = '0 12px 30px rgba(82,133,64,0.08)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* Icon Circle */}
                <div className="w-13 h-13 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 transition-all duration-300 group-hover:scale-110"
                  style={{ width: '3.25rem', height: '3.25rem', background: 'rgba(82,133,64,0.08)', color: 'var(--primary)' }}>
                  {getTypeIcon(report.report_type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center gap-3 mb-1">
                    <h4 className="text-base font-black font-display text-foreground group-hover:text-primary transition-colors truncate">
                      {title}
                    </h4>
                    <span className="text-[9px] px-2 py-0.5 rounded-lg font-black uppercase tracking-widest border flex-shrink-0"
                      style={{ background: status.bg, color: status.color, borderColor: status.border }}>
                      {getStatusLabel(report.status)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mb-2 font-medium">
                    {description}
                  </p>

                  <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <div className="flex items-center gap-1.5">
                      <MdOutlineCalendarToday className="text-sm opacity-70" />
                      {new Date(report.created_at).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="flex items-center gap-1.5 border-l pl-3 border-border">
                      <MdPerson className="text-sm opacity-70" />
                      {t('common.analyst', { defaultValue: 'Analyst' })} #{report.created_by_id}
                    </div>
                  </div>
                </div>

                {/* Arrow */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <MdChevronRight className="text-2xl text-primary" />
                </div>
              </div>
            </Link>
          );
        })
      )}
    </div>
  );
};

export default RecentReports;