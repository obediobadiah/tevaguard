import React, { useState, useEffect } from 'react';
import {
    MdOutlineAnalytics,
    MdSecurity,
    MdOutlineDescription,
    MdSearch,
    MdAccessTime,
    MdFilterList,
    MdChevronLeft,
    MdChevronRight
} from 'react-icons/md';
import { dashboardAPI } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Activities = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all', 'alert', 'report'
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;
    const navigate = useNavigate();

    const { t, i18n } = useTranslation();
    const lang = i18n.language || 'en';

    const getTranslated = (val, langCode = window?.localStorage?.getItem('i18nextLng')?.split('-')[0] || 'en') => {
        if (!val || val === 'null' || val === 'undefined') return '';
        
        // If it's already a JSON string, parse and return the appropriate language
        if (typeof val === 'string' && val.startsWith('{')) {
            try {
                const parsed = JSON.parse(val);
                if (typeof parsed === 'object') {
                    return parsed[langCode] || parsed['en'] || Object.values(parsed)[0] || val;
                }
            } catch (e) {
                // If parsing fails, return original
                return val;
            }
        }
        
        // If it's an object, return the appropriate language
        if (typeof val === 'object') {
            return val[langCode] || val['en'] || Object.values(val)[0] || '';
        }
        
        // For plain strings, return as-is
        return val;
    };

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                setLoading(true);
                const res = await dashboardAPI.getActivities();
                const activityData = res.data?.items || res.data || [];
                setActivities(activityData);
            } catch (error) {
                console.error("Failed to load activities", error);
            } finally {
                setLoading(false);
            }
        };
        fetchActivities();
    }, []);

    // Also update localStorage so unread counts disappear when visiting this page
    useEffect(() => {
        if (activities.length > 0) {
            localStorage.setItem('lastActivityViewedTime', new Date().toISOString());
        }
    }, [activities]);

    const filteredActivities = activities.filter(act => {
        if (filter !== 'all' && act.type !== filter) return false;
        if (searchQuery && !act.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
    });

    // Reset pagination when filter/search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [filter, searchQuery]);

    const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
    const currentActivities = filteredActivities.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const getIcon = (type) => {
        switch (type) {
            case 'alert': return <MdSecurity className="text-xl" />;
            case 'report': return <MdOutlineDescription className="text-xl" />;
            default: return <MdOutlineAnalytics className="text-xl" />;
        }
    };

    const getIconClass = (type) => {
        if (type === 'alert') return 'bg-error/10 text-error';
        if (type === 'report') return 'bg-primary/10 text-primary';
        return 'bg-muted text-muted-foreground';
    };

    const handleNavigate = (act) => {
        if (act.type === 'alert') {
            const id = act.id.replace('alert_', '');
            navigate(`/alerts/${id}`);
        } else if (act.type === 'report') {
            const id = act.id.replace('report_', '');
            navigate(`/reports/${id}`);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 animate-in fade-in zoom-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-10">
                <div>
                    <h1 className="text-3xl lg:text-4xl font-black font-display text-foreground m-0 uppercase tracking-tight flex items-center gap-3">
                        <MdOutlineAnalytics className="text-primary" />
                        {t('activities.title', 'Activity')} <span className="text-primary italic">{t('activities.feed', 'Feed')}</span>
                    </h1>
                    <p className="text-muted-foreground text-sm lg:text-base font-bold mt-2 tracking-wide uppercase">{t('activities.subtitle', 'A history of what\'s happening on the platform')}</p>
                </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white rounded-[2rem] p-4 lg:p-6 lg:rounded-[3rem] shadow-xl shadow-black/[0.03] border border-border/40 mb-10 flex flex-col md:flex-row gap-4 justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl mix-blend-multiply"></div>

                <div className="flex bg-slate-100/50 p-1.5 rounded-2xl border border-border/30 w-full md:w-auto relative z-10">
                    <button
                        onClick={() => setFilter('all')}
                        className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-white shadow-md text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        {t('activities.all', 'All')}
                    </button>
                    <button
                        onClick={() => setFilter('alert')}
                        className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === 'alert' ? 'bg-white shadow-md text-error' : 'text-muted-foreground hover:text-error'}`}
                    >
                        {t('activities.alerts', 'Alerts')}
                    </button>
                    <button
                        onClick={() => setFilter('report')}
                        className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === 'report' ? 'bg-white shadow-md text-primary' : 'text-muted-foreground hover:text-primary'}`}
                    >
                        {t('activities.reports', 'Reports')}
                    </button>
                </div>

                <div className="relative w-full md:w-96 group z-10">
                    <input
                        type="text"
                        placeholder={t('activities.search_placeholder', 'Search logs...')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-border/30 rounded-2xl py-3.5 px-5 pl-12 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all font-bold text-sm lg:text-base group-hover:bg-white inset-shadow-sm"
                    />
                    <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-muted-foreground group-focus-within:text-primary transition-colors" />
                </div>
            </div>

            {/* Activities Timeline */}
            <div className="bg-white rounded-[2rem] lg:rounded-[3rem] shadow-2xl shadow-primary/5 border border-border/30 p-6 lg:p-10 relative">
                <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border/30">
                    <MdFilterList className="text-xl text-primary" />
                    <h2 className="text-xs lg:text-sm font-black uppercase tracking-[0.2em] m-0 text-foreground">{t('activities.timeline', 'Timeline')}</h2>
                    <span className="ml-auto bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">{filteredActivities.length} {t('activities.items', 'Items')}</span>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-50">
                        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                        <p className="mt-4 text-xs font-black uppercase tracking-[0.3em] text-primary animate-pulse">{t('activities.syncing', 'Synchronizing Data')}</p>
                    </div>
                ) : filteredActivities.length === 0 ? (
                    <div className="text-center py-20 opacity-50 bg-slate-50/50 rounded-3xl border border-dashed border-border">
                        <MdSecurity className="text-4xl mx-auto text-muted-foreground mb-4" />
                        <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">{t('activities.no_operations', 'No operations match parameters')}</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {currentActivities.map((act, index) => (
                            <div
                                key={act.id + index}
                                onClick={() => handleNavigate(act)}
                                className="group p-5 rounded-3xl border border-border/20 hover:border-primary/20 hover:shadow-xl transition-all duration-300 cursor-pointer bg-slate-50/30 hover:bg-white flex flex-col md:flex-row gap-5 items-start md:items-center relative overflow-hidden"
                            >
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 group-hover:rotate-3 ${getIconClass(act.type)}`}>
                                    {getIcon(act.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${getIconClass(act.type)}`}>
                                            {act.type} / {act.severity || 'info'}
                                        </span>
                                    </div>
                                    <p className="text-sm lg:text-base font-bold text-foreground m-0 truncate group-hover:text-primary transition-colors">
                                        {(() => {
                                            const translatedDesc = getTranslated(act.description);
                                            return translatedDesc;
                                        })()}
                                    </p>
                                </div>
                                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto mt-2 md:mt-0 pt-3 md:pt-0 border-t md:border-None border-border/30 gap-4">
                                    <div className="flex items-center gap-1.5 text-muted-foreground group-hover:text-foreground transition-colors">
                                        <MdAccessTime className="text-sm" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                                            {new Date(act.timestamp).toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-black text-slate-500">
                                            {act.user ? act.user.charAt(0).toUpperCase() : 'S'}
                                        </div>
                                        <span className={`text-[10px] uppercase font-bold tracking-wider ${act.user === 'External Agent' ? 'text-error opacity-80' : 'text-muted-foreground'}`}>{act.user || 'System'}</span>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between pt-8 mt-8 border-t border-border/30">
                                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                                    {t('activities.page_of', 'Page {{current}} of {{total}}', { current: currentPage, total: totalPages })}
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="p-2 lg:px-4 lg:py-2.5 rounded-xl bg-slate-100 text-muted-foreground hover:bg-primary hover:text-white disabled:opacity-50 disabled:hover:bg-slate-100 disabled:hover:text-muted-foreground transition-all flex items-center gap-1 font-black text-[10px] uppercase tracking-widest"
                                    >
                                        <MdChevronLeft className="text-sm lg:text-lg" />
                                        <span className="hidden sm:inline">{t('activities.prev', 'Prev')}</span>
                                    </button>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                        className="p-2 lg:px-4 lg:py-2.5 rounded-xl bg-slate-100 text-muted-foreground hover:bg-primary hover:text-white disabled:opacity-50 disabled:hover:bg-slate-100 disabled:hover:text-muted-foreground transition-all flex items-center gap-1 font-black text-[10px] uppercase tracking-widest"
                                    >
                                        <span className="hidden sm:inline">{t('activities.next', 'Next')}</span>
                                        <MdChevronRight className="text-sm lg:text-lg" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Activities;
