import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MdChevronLeft,
  MdLocationOn,
  MdAccessTime,
  MdPerson,
  MdVerified,
  MdInfo,
  MdEdit,
  MdDelete,
  MdLocalFireDepartment,
  MdOutlineForest,
  MdWater,
  MdPets,
  MdPhotoCamera,
  MdShare,
  MdNotificationsActive,
  MdOutlineAnalytics,
  MdWarning,
  MdCheckCircle,
  MdHourglassEmpty,
  MdCancel,
  MdPrint,
  MdFileDownload,
  MdOutlineShield
} from 'react-icons/md';

import { reportAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';

const ReportDetails = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';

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
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, userCountry } = useAuth();
  const { showToast } = useToast();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Compute allowed alerts based on user scope
  const allowedAlerts = useMemo(() => {
    if (!report?.alerts) return [];
    if (currentUser?.role === 'admin') return report.alerts;
    if (!userCountry?.id) return [];
    return report.alerts.filter(a => String(a.country_id) === String(userCountry.id));
  }, [report?.alerts, currentUser, userCountry]);

  // Inline Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [updating, setUpdating] = useState(false);

  // Ref for the printable section
  const printRef = useRef(null);

  const handlePrint = () => {
    if (!report) return;
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) {
      showToast("Popup blocked! Please allow popups to print reports.", "error");
      return;
    }
    const reportTitle = getTranslated(report.title, lang) || 'Report';
    const generatedDate = new Date().toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US');
    const authorName = report.created_by?.full_name || 'System';
    const createdAt = new Date(report.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US');
    const logoUrl = `${window.location.origin}/images/tevaguard-logo.svg`;
    const englishCountryName = getTranslated(userCountry?.name, 'en') || 'Kenya';

    // Build alert rows HTML
    const alertRows = allowedAlerts.map(alert => `
            <tr>
                <td style="font-family:monospace;color:#6b7280;">#${alert.id}</td>
                <td><span class="badge badge-${alert.type || 'default'}">${alert.type || '?'}</span></td>
                <td>${getTranslated(alert.location_name) || alert.region || '—'}</td>
                <td><span class="status-badge status-${alert.status || 'active'}">${alert.status || '—'}</span></td>
                <td style="font-weight:700;color:${alert.severity === 'high' ? '#dc2626' : alert.severity === 'medium' ? '#d97706' : '#0369a1'}">${alert.severity || '—'}</td>
                <td style="color:#6b7280;">${alert.timestamp ? new Date(alert.timestamp).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US') : '—'}</td>
            </tr>
        `).join('');

    win.document.write(`<!DOCTYPE html>
    <html lang="${lang}">
    <head>
        <meta charset="UTF-8" />
        <title>TevaGuard - ${reportTitle}</title>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js" crossorigin=""></script>
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap');
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; color: #0f172a; background: #e2e8f0; font-size: 13px; }

            .print-container { max-width: 800px; margin: 0 auto; background: #fff; box-shadow: 0 10px 25px rgba(0,0,0,0.1); min-height: 100vh; position: relative; padding-bottom: 80px; }

            /* ── Header ──────────────────────────────────────── */
            .print-header {
                background: linear-gradient(135deg, #0b4d2e 0%, #166534 60%, #15803d 100%);
                padding: 28px 40px 24px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                color: white;
            }
            .header-left { display: flex; align-items: center; gap: 16px; }
            .logo-wrap { width: 50px; height: 50px; background: #fff; border-radius: 14px; display: flex; align-items: center; justify-content: center; padding: 8px; flex-shrink: 0; }
            .logo-wrap img { width: 100%; height: 100%; object-fit: contain; }
            .brand-name { font-size: 22px; font-weight: 900; letter-spacing: -0.03em; text-transform: uppercase; line-height: 1; }
            .brand-tagline { font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.25em; color: rgba(255,255,255,0.6); margin-top: 4px; }
            .header-right { text-align: right; }
            .report-label { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.2em; color: rgba(255,255,255,0.5); }
            .report-id { font-size: 20px; font-weight: 900; font-family: monospace; color: rgba(255,255,255,0.9); }

            /* ── Meta strip ──────────────────────────────────── */
            .meta-strip {
                background: #f8fafc;
                border-bottom: 2px solid #e2e8f0;
                padding: 16px 40px;
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 24px;
            }
            .meta-item { }
            .meta-label { font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.2em; color: #94a3b8; margin-bottom: 4px; }
            .meta-value { font-size: 12px; font-weight: 700; color: #1e293b; }

            /* ── Body ────────────────────────────────────────── */
            .print-body { padding: 32px 40px; }
            .section-title {
                font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.25em;
                color: #15803d; margin-bottom: 12px; padding-bottom: 8px;
                border-bottom: 2px solid #dcfce7; display: flex; align-items: center; gap: 8px;
            }
            .section-title::before { content: ''; width: 4px; height: 14px; background: #15803d; border-radius: 4px; display: inline-block; }

            .summary-box {
                background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;
                padding: 20px 24px; margin-bottom: 28px; font-style: italic;
                color: #475569; font-size: 13px; line-height: 1.8; position: relative;
            }
            .summary-box::before { content: '"'; font-size: 60px; color: #dcfce7; position: absolute; top: -10px; left: 16px; font-family: Georgia, serif; line-height: 1; }
            .summary-box p { padding-left: 24px; }

            /* ── Table ───────────────────────────────────────── */
            table { width: 100%; border-collapse: collapse; border-radius: 12px; overflow: hidden; margin-bottom: 32px; }
            thead tr { background: #0b4d2e; color: white; }
            th { padding: 10px 14px; font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.2em; text-align: left; }
            tbody tr { border-bottom: 1px solid #f1f5f9; }
            tbody tr:nth-child(even) { background: #f8fafc; }
            td { padding: 10px 14px; font-size: 11.5px; vertical-align: middle; }

            .badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.12em; border: 1px solid; }
            .badge-fire { background:#fef2f2; color:#dc2626; border-color:#fecaca; }
            .badge-deforestation { background:#ecfdf5; color:#047857; border-color:#a7f3d0; }
            .badge-pollution { background:#ecfeff; color:#0e7490; border-color:#a5f3fc; }
            .badge-fishing, .badge-inland_fishing_risk { background:#eff6ff; color:#1d4ed8; border-color:#bfdbfe; }
            .badge-mining { background:#fffbeb; color:#b45309; border-color:#fde68a; }
            .badge-default { background:#f8fafc; color:#475569; border-color:#e2e8f0; }

            .status-badge { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 8px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.12em; }
            .status-active { background:#fef2f2; color:#dc2626; }
            .status-resolved { background:#f0fdf4; color:#16a34a; }
            .status-investigating { background:#fffbeb; color:#d97706; }
            .status-confirmed,.status-verified { background:#eff6ff; color:#2563eb; }

            .no-alerts { padding: 32px; text-align: center; background: #f8fafc; border-radius: 12px; color: #94a3b8; font-size: 12px; font-weight: 600; }

            /* ── Footer ──────────────────────────────────────── */
            .print-footer {
                background: #0b4d2e;
                color: rgba(255,255,255,0.7);
                padding: 18px 40px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 9px;
                font-weight: 600;
                letter-spacing: 0.1em;
                text-transform: uppercase;
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
            }
            .footer-brand { color: white; font-weight: 900; letter-spacing: 0.15em; }
            .footer-confidential { 
                background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); 
                padding: 3px 10px; border-radius: 999px; color: rgba(255,255,255,0.8); 
            }

            @media print {
                body { background: white; margin: 0; padding: 0; }
                .print-container { box-shadow: none; max-width: 100%; padding-bottom: 0; margin: 0; }
                * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
                .print-header { background: linear-gradient(135deg, #0b4d2e, #15803d) !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                .meta-strip { background: #f8fafc !important; }
                .section-title { color: #15803d !important; border-bottom-color: #dcfce7 !important; page-break-after: avoid; break-after: avoid; }
                .summary-box { background: #f8fafc !important; page-break-inside: avoid; break-inside: avoid; }
                h2 { page-break-after: avoid; break-after: avoid; }
                #print-map { page-break-inside: avoid; break-inside: avoid; display: block; -webkit-print-color-adjust: exact; }
                table { page-break-inside: auto; break-inside: auto; width: 100%; }
                thead { display: table-header-group; }
                thead tr { background: #0b4d2e !important; color: white !important; }
                tr { page-break-inside: avoid; page-break-after: auto; break-inside: avoid; break-after: auto; }
                tbody tr:nth-child(even) { background: #f8fafc !important; }
                .print-footer { background: #0b4d2e !important; color: rgba(255,255,255,0.9) !important; position: static !important; margin-top: 20px; page-break-inside: avoid; }
                .badge, .status-badge { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                .badge-fire { background: #fef2f2 !important; color: #dc2626 !important; }
                .badge-deforestation { background: #ecfdf5 !important; color: #047857 !important; }
                .badge-pollution { background: #ecfeff !important; color: #0e7490 !important; }
                .badge-fishing, .badge-inland_fishing_risk { background: #eff6ff !important; color: #1d4ed8 !important; }
                .badge-mining { background: #fffbeb !important; color: #b45309 !important; }
                .badge-default { background: #f8fafc !important; color: #475569 !important; }
                .status-active { background: #fef2f2 !important; color: #dc2626 !important; }
                .status-resolved { background: #f0fdf4 !important; color: #16a34a !important; }
                .status-investigating { background: #fffbeb !important; color: #d97706 !important; }
                .status-confirmed, .status-verified { background: #eff6ff !important; color: #2563eb !important; }
                @page { margin: 1cm; size: A4; }
            }
        </style>
    </head>
    <body>
      <div class="print-container">
        <!-- Header -->
        <div class="print-header">
            <div class="header-left">
                <div class="logo-wrap">
                    <img src="${logoUrl}" alt="TevaGuard" onerror="this.style.display='none'" />
                </div>
                <div>
                    <div class="brand-name">TevaGuard</div>
                    <div class="brand-tagline">Environmental Intelligence Platform</div>
                </div>
            </div>
            <div class="header-right">
                <div class="report-label">${lang === 'fr' ? 'Rapport' : 'Report'}</div>
                <div class="report-id">#${String(report.id).padStart(4, '0')}</div>
            </div>
        </div>

        <!-- Meta Strip -->
        <div class="meta-strip">
            <div class="meta-item">
                <div class="meta-label">${lang === 'fr' ? 'Auteur' : 'Author'}</div>
                <div class="meta-value">${authorName}</div>
            </div>
            <div class="meta-item">
                <div class="meta-label">${lang === 'fr' ? 'Créé le' : 'Created'}</div>
                <div class="meta-value">${createdAt}</div>
            </div>
            <div class="meta-item">
                <div class="meta-label">${lang === 'fr' ? 'Format' : 'Format'}</div>
                <div class="meta-value">${report.file_format?.toUpperCase() || 'DATA'}</div>
            </div>
            <div class="meta-item">
                <div class="meta-label">${lang === 'fr' ? 'Statut' : 'Status'}</div>
                <div class="meta-value">${report.status?.toUpperCase() || '—'}</div>
            </div>
        </div>

        <!-- Body -->
        <div class="print-body">
            <h2 style="font-size:20px;font-weight:900;text-transform:uppercase;letter-spacing:-0.02em;color:#0b4d2e;margin-bottom:8px;">${reportTitle}</h2>
            <p style="font-size:9px;color:#94a3b8;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;margin-bottom:24px;">${lang === 'fr' ? 'Rapport de synthèse environnementale' : 'Environmental Intelligence Report'}</p>

            ${report.description ? `
            <div class="section-title">${lang === 'fr' ? 'Résumé' : 'Summary'}</div>
            <div class="summary-box"><p>${getTranslated(report.description, lang)}</p></div>
            ` : ''}

            <div class="section-title" style="margin-top: 32px;">${lang === 'fr' ? 'Carte des incidents' : 'Incident Map'}</div>
            <div id="print-map" style="width: 100%; height: 400px; background: #e2e8f0; border-radius: 12px; margin-bottom: 32px; border: 1px solid #cbd5e1; z-index: 1;"></div>

            <div class="section-title">${lang === 'fr' ? 'Alertes incluses' : 'Included Alerts'} (${allowedAlerts.length})</div>
            ${allowedAlerts.length > 0 ? `

            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>${lang === 'fr' ? 'Type' : 'Type'}</th>
                        <th>${lang === 'fr' ? 'Localisation' : 'Location'}</th>
                        <th>${lang === 'fr' ? 'Statut' : 'Status'}</th>
                        <th>${lang === 'fr' ? 'Priorité' : 'Severity'}</th>
                        <th>${lang === 'fr' ? 'Date' : 'Date'}</th>
                    </tr>
                </thead>
                <tbody>${alertRows}</tbody>
            </table>
            ` : `<div class="no-alerts">${lang === 'fr' ? 'Aucune alerte liée à ce rapport.' : 'No alerts linked to this report.'}</div>`}
        </div>

        <!-- Footer -->
        <div class="print-footer">
            <span class="footer-brand">TevaGuard</span>
            <span>${lang === 'fr' ? 'Généré le' : 'Generated'}: ${generatedDate}</span>
            <span class="footer-confidential">${lang === 'fr' ? 'Confidentiel' : 'Confidential'}</span>
        </div>
      </div>

        <script>
            setTimeout(async function() {
                try {
                    var alerts = ${JSON.stringify(allowedAlerts)};
                    var mapEl = document.getElementById('print-map');
                    if (!mapEl) {
                        window.print();
                        return;
                    }

                    var map = L.map('print-map', { 
                        zoomControl: false, 
                        preferCanvas: true, 
                        fadeAnimation: false, 
                        zoomAnimation: false, 
                        markerZoomAnimation: false 
                    });
                    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        attribution: '&copy; OpenStreetMap',
                        crossOrigin: true
                    }).addTo(map);

                    var bounds = [];
                    var added = 0;

                    try {
                        const cName = "${englishCountryName}";
                        const response = await fetch('https://nominatim.openstreetmap.org/search?country=' + encodeURIComponent(cName) + '&polygon_geojson=1&format=json');
                        const data = await response.json();
                        
                        if (data && data.length > 0) {
                            const geojson = data[0].geojson;
                            const layer = L.geoJSON(geojson, {
                                style: { color: '#15803d', weight: 2, opacity: 0.8, fillOpacity: 0.05, fillColor: '#15803d' }
                            }).addTo(map);
                            const layBounds = layer.getBounds();
                            bounds.push([layBounds.getSouthWest().lat, layBounds.getSouthWest().lng]);
                            bounds.push([layBounds.getNorthEast().lat, layBounds.getNorthEast().lng]);
                            added++;
                        }
                    } catch (e) {
                        console.error("Failed to load country polygon", e);
                    }
                    
                    alerts.forEach(function(a) {
                        try {
                            var lat = a.latitude !== undefined ? parseFloat(a.latitude) : NaN;
                            var lng = a.longitude !== undefined ? parseFloat(a.longitude) : NaN;
                            if (isNaN(lat) && a.location) { lat = parseFloat(a.location.lat); lng = parseFloat(a.location.lng); }
                            if (isNaN(lat)) { lat = parseFloat(a.location_lat); lng = parseFloat(a.location_lng); }
                            if (isNaN(lat)) { lat = parseFloat(a.lat); lng = parseFloat(a.lng); }

                            if (!isNaN(lat) && !isNaN(lng)) {
                                var color = a.severity === 'high' || a.severity === 'critical' ? '#dc2626' : (a.severity === 'medium' ? '#d97706' : '#2563eb');
                                var iconHtml = '<div style="background-color: ' + color + '; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.4);"></div>';
                                var customIcon = L.divIcon({ className: '', html: iconHtml, iconSize: [14, 14], iconAnchor: [7, 7] });
                                
                                L.marker([lat, lng], { icon: customIcon }).addTo(map);
                                bounds.push([lat, lng]);
                                added++;
                            }
                        } catch (err) {
                            console.error("Marker failed", err);
                        }
                    });

                    if (added > 0) {
                        map.fitBounds(bounds, { padding: [30, 30], animate: false });
                    } else {
                        map.setView([0, 0], 2, { animate: false });
                    }
                    
                    setTimeout(function() {
                        map.invalidateSize();
                    }, 500);

                } catch (err) {
                    console.error("Map initialization failed", err);
                } finally {
                    setTimeout(async function() {
                        try {
                            if (typeof html2canvas !== 'undefined') {
                                const mapElement = document.getElementById('print-map');
                                const canvas = await html2canvas(mapElement, { 
                                    useCORS: true, 
                                    allowTaint: false,
                                    backgroundColor: '#e2e8f0',
                                    scale: 2 // High resolution screenshot
                                });
                                const imgData = canvas.toDataURL('image/png');
                                mapElement.innerHTML = '<img src="' + imgData + '" style="width: 100%; height: 100%; object-fit: cover; border-radius: 12px; display: block;" />';
                                mapElement.className = '';
                            }
                        } catch(e) {
                            console.error("Screenshot capture failed", e);
                        }
                        
                        setTimeout(function() {
                            window.print();
                        }, 500);
                    }, 2500);
                }
            }, 100);
        </script>
    </body>
    </html>`);
    win.document.close();
    win.focus();
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      showToast('success', t('common.link_copied', 'Link copied to clipboard!'));
    }).catch(() => {
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showToast('success', t('common.link_copied', 'Link copied to clipboard!'));
    });
  };

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const response = await reportAPI.getReport(id);
        const reportData = response.data;

        // Map to UI-friendly structure
        setReport({
          id: reportData.id,
          type: reportData.report_type,
          title: reportData.title,
          description: reportData.description,
          status: reportData.status,
          created_at: reportData.created_at,
          file_format: reportData.file_format,
          parameters: reportData.parameters || {},
          file_path: reportData.file_path,
          visibility: reportData.visibility || 'public',
          owner_id: reportData.created_by_id, // For ownership check
          created_by: reportData.created_by,
          alerts: reportData.alerts || []
        });
        setEditTitle(getTranslated(reportData.title, lang));
        setError(null);
      } catch (err) {
        console.error('Error fetching report details:', err);
        setError(t('reports.details.error_load', 'Failed to load report from the archive'));
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchReport();
    }
  }, [id]);

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh]">
        <MdWarning className="text-5xl text-error mb-4" />
        <h3 className="text-xl font-black uppercase text-foreground">{t('common.error', 'Error')}</h3>
        <p className="text-muted-foreground mt-2">{error}</p>
        <button
          onClick={() => navigate('/reports')}
          className="mt-8 btn-premium py-3 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest"
        >
          {t('reports.details.back_to_reports', 'Back to Reports')}
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[70vh] relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/5 rounded-full blur-[100px] animate-pulse"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-24 h-24 relative mb-10">
            <div className="absolute inset-0 border-[3px] border-primary/20 rounded-full animate-ping"></div>
            <div className="absolute inset-0 border-t-[3px] border-primary border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <MdOutlineAnalytics className="text-3xl text-primary animate-pulse-soft" />
            </div>
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mt-4 pl-1">{t('common.loading', 'Loading...')}</p>
        </div>
      </div>
    );
  }

  const getReportTypeIcon = (type) => {
    switch (type) {
      case 'fire': return <MdLocalFireDepartment className="text-error" />;
      case 'deforestation': return <MdOutlineForest className="text-warning" />;
      case 'pollution': return <MdWater className="text-info" />;
      case 'poaching': return <MdPets className="text-secondary" />;
      default: return <MdInfo />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
      case 'verified':
        return (
          <div className="px-4 py-2 bg-success/5 text-success rounded-full border border-success/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <MdCheckCircle className="text-lg" /> {t('reports_page.status.finished', 'Completed')}
          </div>
        );
      case 'processing':
      case 'pending':
        return (
          <div className="px-4 py-2 bg-warning/5 text-warning rounded-full border border-warning/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <MdHourglassEmpty className="text-lg" /> {t('reports_page.status.preparing', 'Processing')}
          </div>
        );
      case 'failed':
      case 'rejected':
        return (
          <div className="px-4 py-2 bg-error/5 text-error rounded-full border border-error/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <MdCancel className="text-lg" /> {t('reports_page.status.failed', 'Failed')}
          </div>
        );
      default:
        return (
          <div className="px-4 py-2 bg-muted/5 text-muted-foreground rounded-full border border-muted/10 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
            <MdInfo className="text-lg" /> {t(`reports_page.status.${status}`, status)}
          </div>
        );
    }
  };

  const handleVisibilityChange = async (newVisibility) => {
    try {
      await reportAPI.updateReport(id, { visibility: newVisibility });
      setReport(prev => ({ ...prev, visibility: newVisibility }));
      showToast(t('reports.details.visibility_updated', 'Report set as ') + newVisibility, "success");
    } catch (error) {
      console.error("Failed to update visibility", error);
      showToast(t('reports.details.visibility_update_failed', 'Failed to update privacy settings'), "error");
    }
  };

  const handleUpdateTitle = async () => {
    if (!editTitle.trim()) return;
    setUpdating(true);
    try {
      await reportAPI.updateReport(id, { title: editTitle });
      setReport(prev => ({ ...prev, title: editTitle }));
      setIsEditing(false);
      showToast(t('reports.details.title_updated', 'Report title updated'), "success");
    } catch (error) {
      console.error("Failed to update title", error);
      showToast(t('reports.form.error_submit', 'Failed to update report'), "error");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8 animate-visible">
      {/* Header / Actions Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/reports')}
            className="w-9 h-9 bg-white shadow-md rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary transition-all active:scale-95 border border-border/40 group/back hover:border-primary/20"
          >
            <MdChevronLeft className="text-xl group-hover/back:-translate-x-0.5 transition-transform" />
          </button>
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary mb-0">{t('reports.details.title', 'Intelligence Dossier')}</p>
            <h1 className="text-xl lg:text-2xl font-black font-display text-foreground m-0 uppercase tracking-tight leading-none">
              {t('reports.details.report_prefix', 'Report')} <span className="text-primary">{t('reports.details.report_suffix', 'Summary')}</span> <span className="text-muted-foreground/40 ml-1">#TR{report.id.toString().padStart(4, '0')}</span>
            </h1>
          </div>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          {report.status === 'completed' && (
            <a
              href={`${process.env.REACT_APP_API_URL || ''}/api/reports/download/${report.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-none btn-premium py-2 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center group shadow-lg shadow-primary/10"
            >
              <MdFileDownload className="text-lg group-hover:translate-y-0.5 transition-transform" />
              <span className="ml-2 hidden lg:inline">{t('reports.details.download_report', 'Download')}</span>
            </a>
          )}
          {(currentUser?.role === 'admin' || report.created_by?.id === currentUser?.id) && (
            <button
              onClick={() => navigate(`/reports/edit/${report.id}`)}
              className="w-9 h-9 bg-white rounded-xl text-muted-foreground shadow-md border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-95"
              title={t('common.edit', 'Full Edit')}
            >
              <MdEdit className="text-base" />
            </button>
          )}
          <button
            onClick={handleShare}
            title={t('common.share', 'Share / Copy Link')}
            className="w-9 h-9 bg-white rounded-xl text-muted-foreground shadow-md border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-95"
          >
            <MdShare className="text-base" />
          </button>
          <button
            onClick={handlePrint}
            className="w-9 h-9 bg-white rounded-xl text-muted-foreground shadow-md border border-border/30 flex items-center justify-center hover:text-primary transition-all active:scale-95"
            title={t('reports.print_report', 'Print Report')}
          >
            <MdPrint className="text-base" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Main Intelligence Body */}
        <div className="lg:col-span-8 space-y-6">
          {/* Primary View */}
          <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-border/30">
            <div className="p-6 lg:p-8">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 pb-6 border-b border-border/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-2xl shadow-inner text-primary">
                    <MdOutlineAnalytics />
                  </div>
                  <div>
                    <h2 className="text-lg font-black font-display text-foreground m-0 uppercase tracking-tight leading-tight">{getTranslated(report.title, lang)}</h2>
                    <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest text-primary italic mt-0.5 opacity-60">
                      {t(`report_templates.${report.type}`, report.type)} {t('reports.details.type_suffix', 'type')}
                    </div>
                  </div>
                </div>
                <div className="w-full sm:w-auto">
                  {getStatusBadge(report.status)}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60">{t('reports.details.summary', 'Executive Summary')}</h3>
                </div>
                <div className="p-4 lg:p-6 bg-slate-50 border border-border/10 rounded-2xl italic">
                  <p className="text-muted-foreground text-xs lg:text-sm font-medium leading-relaxed m-0 opacity-80">
                    "{getTranslated(report.description, lang) === 'null' ? 'No Description' : getTranslated(report.description, lang) || t('reports.details.summary_placeholder', { type: t(`report_templates.${report.type}`, report.type.replace('_', ' ')) })}"
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {report.created_by && (
                  <div className="p-3 bg-slate-50/50 rounded-xl border border-border/10 flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-white border border-border/20 text-slate-400 flex items-center justify-center font-black text-[9px] shadow-sm">
                      {report.created_by?.full_name?.charAt(0) || 'U'}
                    </div>
                    <p className="font-black text-[10px] text-muted-foreground/60 uppercase tracking-wider m-0">{report.created_by?.full_name || t('alerts_page.system', 'System')}</p>
                  </div>
                )}
                <div className="p-3 bg-slate-50/50 rounded-xl border border-border/10 flex items-center gap-3">
                  <MdAccessTime className="text-primary/40 text-lg" />
                  <p className="font-black text-[10px] text-muted-foreground/60 uppercase tracking-wider m-0">{new Date(report.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Linked Alerts */}
          <div className="bg-white shadow-sm rounded-2xl p-6 lg:p-8 border border-border/30">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[10px] font-black text-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                <span className="w-1 h-4 bg-primary rounded-full"></span>
                {t('reports.details.included_alerts', 'Telemetry Stream')}
                <span className="text-primary/40">({allowedAlerts.length})</span>
              </h3>
            </div>

            {allowedAlerts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1 no-scrollbar">
                {allowedAlerts.map(alert => (
                  <div key={alert.id} className="p-3 bg-slate-50/50 rounded-xl border border-border/10 hover:border-primary/20 transition-all group">
                    <div className="flex justify-between items-center gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-border/20 flex items-center justify-center text-lg text-primary shadow-sm group-hover:scale-105 transition-transform">
                          {getReportTypeIcon(alert.type)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[8px] font-black uppercase tracking-widest text-primary/60 mb-0.5">#TS-{alert.id}</p>
                          <h4 className="text-[11px] font-bold text-foreground truncate m-0">{getTranslated(alert.location_name) || getTranslated(alert.region) || t('common.unknown_location', 'Sector Alpha')}</h4>
                          <p className="text-[8px] font-black uppercase tracking-tight text-muted-foreground/40 m-0">{new Date(alert.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/alerts/${alert.id}`)}
                        className="w-8 h-8 rounded-lg bg-white border border-border/20 flex items-center justify-center text-primary/40 hover:text-primary transition-all"
                      >
                        <MdChevronLeft className="rotate-180 text-lg" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 bg-slate-50/30 rounded-xl border border-dashed border-border/20 text-center">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/30 m-0">{t('reports.details.no_alerts', 'No metadata linked.')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-6">
          {/* Document Stats Card */}
          <div className="bg-slate-950 rounded-2xl p-6 lg:p-7 text-white shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors"></div>
            <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 mb-5 flex items-center gap-2 leading-none">
              {t('reports.details.summary_info', 'Technical Specs')}
            </h4>
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-[8px] font-black uppercase tracking-widest text-primary/60">{t('reports.details.file_format', 'Format')}</span>
                <span className="text-xs font-black uppercase tracking-tight">{report.file_format?.toUpperCase() || 'DATA'}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-[8px] font-black uppercase tracking-widest text-primary/60">{t('reports.details.charts_included', 'VisGrid')}</span>
                <span className="text-xs font-black uppercase tracking-tight">{report.parameters.include_charts ? t('common.yes', 'ON') : t('common.no', 'OFF')}</span>
              </div>
            </div>
            {report.status === 'completed' && (
              <button
                onClick={() => window.open(`${process.env.REACT_APP_API_URL || ''}/api/reports/download/${report.id}`)}
                className="w-full mt-6 py-3.5 bg-primary text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all relative z-10"
              >
                {t('reports.details.download_report', 'Deploy File')}
              </button>
            )}
          </div>

          {/* Metadata Detail */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-border/30">
            <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-foreground/40 mb-4">{t('reports.details.statut', 'Control Status')}</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-border/10">
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">{t('reports.details.report_state_label', 'Phases')}</span>
                <span className="text-[9px] font-black uppercase text-foreground">{report.status}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/10">
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60">{t('reports.details.visibility_label', 'Clearance')}</span>
                <span className="text-[9px] font-black uppercase text-foreground">{t(`common.${report.visibility || 'public'}`, report.visibility || 'Public')}</span>
              </div>

              {/* Visibility Classification Selector */}
              {(currentUser?.role === 'admin' || (currentUser?.role === 'investigator' && report.created_by?.id === currentUser?.id)) && (
                <div className="pt-2">
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-border/10">
                    <MdOutlineShield className="text-primary/40 text-lg" />
                    <div className="flex-1">
                      <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground/40 mb-0.5">{t('alerts.declare.who_can_see', 'Dossier Access')}</p>
                      <select
                        value={report.visibility || 'public'}
                        onChange={(e) => handleVisibilityChange(e.target.value)}
                        className="w-full bg-transparent border-none p-0 text-[10px] font-black focus:ring-0 cursor-pointer uppercase tracking-tight text-foreground"
                      >
                        <option value="public">{t('alerts.declare.public', 'Everyone')}</option>
                        <option value="organization">{t('alerts.declare.organization', 'Group Only')}</option>
                        <option value="private">{t('alerts.declare.private', 'Restricted')}</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* System Warning */}
          <div className="p-4 bg-red-50/50 border border-red-100 rounded-xl flex items-start gap-3">
            <MdWarning className="text-base text-red-500 mt-0.5" />
            <div>
              <h4 className="text-[8px] font-black uppercase tracking-widest text-red-600 mb-0.5">{t('alerts_page.important', 'Sensitive')}</h4>
              <p className="text-[9px] font-medium leading-relaxed m-0 text-red-500/70">
                {t('reports.details.warning_message', 'Exercise caution when shared.')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;
