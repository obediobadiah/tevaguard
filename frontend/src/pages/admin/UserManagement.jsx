import React, { useState, useEffect } from 'react';
import { userAPI } from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import {
  MdCheckCircle,
  MdCancel,
  MdPerson,
  MdSecurity,
  MdDeleteForever,
  MdAdminPanelSettings,
  MdRefresh,
  MdShield,
  MdSearch,
  MdWarning,
  MdNotificationsActive
} from 'react-icons/md';
import { useToast } from '../../contexts/ToastContext';
import { useTranslation } from 'react-i18next';

const UserManagement = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || 'en';
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Filter State
  const [filters, setFilters] = useState({
    search: '',
    role: 'all',
    status: 'all',
    organization: 'all'
  });

  const fetchUsers = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await userAPI.getUsers();
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleApproval = async (id, status) => {
    try {
      await userAPI.updateStatus(id, { is_approved: status });
      fetchUsers();
    } catch (err) {
      console.error("Failed to update status");
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await userAPI.updateStatus(id, { role });
      fetchUsers();
    } catch (err) {
      console.error("Failed to change role");
    }
  };

  const handleDelete = (id) => {
    setUserToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await userAPI.deleteUser(userToDelete);
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      fetchUsers();
      showToast(t('admin.users.user_deleted_success', 'User deleted successfully.'), "success");
    } catch (err) {
      console.error("Failed to delete");
      showToast(t('admin.users.delete_failed', 'Delete failed: Please try again later.'), "error");
    }
  };

  const openUserDetail = (user) => {
    navigate(`/admin/users/${user.id}`);
  };

  // 1. Get unique list of organizations from current users
  const organizations = ['all', ...new Set(users.map(u => u.organization || 'Independent'))];

  // 2. Filter logic
  const filteredUsers = users.filter(user => {
    const searchLower = filters.search.toLowerCase();
    const fullName = (user.full_name || '').toLowerCase();
    const username = (user.username || '').toLowerCase();
    const email = (user.email || '').toLowerCase();
    const organization = (user.organization || 'Independent').toLowerCase();

    const matchesSearch = !filters.search ||
      fullName.includes(searchLower) ||
      username.includes(searchLower) ||
      email.includes(searchLower) ||
      organization.includes(searchLower);

    const matchesRole = filters.role === 'all' || user.role === filters.role;
    const matchesStatus = filters.status === 'all' ||
      (filters.status === 'approved' && user.is_approved) ||
      (filters.status === 'pending' && !user.is_approved);

    const userOrg = user.organization || 'Independent';
    const matchesOrg = filters.organization === 'all' || userOrg === filters.organization;

    return matchesSearch && matchesRole && matchesStatus && matchesOrg;
  });

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col justify-center items-center p-12">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-10 space-y-8 animate-visible relative">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xl shadow-inner">
              <MdShield />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight">{t('admin.users.title_user', 'User')} <span className="text-primary italic">{t('admin.users.title_management', 'Management')}</span></h1>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">{t('admin.users.subtitle', 'Manage who can access the platform')}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate('/admin/broadcast')}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition-all active:scale-95 group"
          >
            <MdNotificationsActive className="text-lg group-hover:animate-bounce" />
            <span className="text-[10px] font-black uppercase tracking-widest">{t('admin.users.broadcast_btn', 'Broadcast News')}</span>
          </button>
          
          <button
            onClick={() => fetchUsers(true)}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-all active:scale-95 group disabled:opacity-50"
          >
            <MdRefresh className={`text-lg transition-transform duration-700 ${refreshing ? 'animate-spin text-primary' : 'group-hover:rotate-180'}`} />
            <span className="text-[10px] font-black uppercase tracking-widest">{t('common.refresh', 'Refresh')}</span>
          </button>
        </div>
      </div>

      {/* Statistics Quick-View */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
        {[
          { label: t('admin.users.total_users', 'Total Users'), value: users.length, icon: <MdPerson className="text-secondary" /> },
          { label: t('admin.users.pending_approval', 'Pending Approval'), value: users.filter(u => !u.is_approved).length, icon: <MdShield className="text-warning" /> },
          { label: t('admin.users.admins', 'Admins'), value: users.filter(u => u.role === 'admin').length, icon: <MdSecurity className="text-primary" /> },
          { label: t('admin.users.investigators', 'Investigators'), value: users.filter(u => u.role === 'investigator').length, icon: <MdAdminPanelSettings className="text-info" /> },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-4 lg:p-6 border-white/40 flex items-center gap-4 group hover:border-primary/20 transition-all cursor-default">
            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-2xl bg-muted/50 flex items-center justify-center text-xl lg:text-2xl group-hover:scale-110 transition-transform">{stat.icon}</div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground leading-none mb-1.5">{stat.label}</p>
              <p className="text-xl lg:text-2xl font-black font-display text-foreground leading-none">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters Bar */}
      <div className="glass-card p-4 lg:p-6 border-white/40 grid grid-cols-1 md:grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full lg:w-auto">
          <MdSearch className="absolute left-4 lg:left-5 top-1/2 -translate-y-1/2 text-muted-foreground text-xl lg:text-2xl" />
          <input
            type="text"
            placeholder={t('admin.users.search_placeholder', 'Search by name, ID or organization...')}
            className="w-full bg-slate-50 border-none rounded-xl lg:rounded-2xl py-3.5 lg:py-4 pl-12 lg:pl-16 pr-6 focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-medium transition-all"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        {/* Role Filter */}
        <div className="space-y-1.5">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="w-full bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
          >
            <option value="all">{t('admin.users.all_roles', 'All Roles')}</option>
            <option value="admin">{t('admin.users.role_admin', 'Admin')}</option>
            <option value="investigator">{t('admin.users.role_investigator', 'Investigator')}</option>
            <option value="observer">{t('admin.users.role_observer', 'Observer')}</option>
          </select>
        </div>

        {/* Agency Filter */}
        <div className="space-y-1.5">
          <select
            value={filters.organization}
            onChange={(e) => setFilters({ ...filters, organization: e.target.value })}
            className="w-full bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
          >
            {organizations.map(org => (
              <option key={org} value={org}>{org === 'all' ? t('admin.users.all_organizations', 'All Organizations') : org}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="space-y-1.5">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="w-full bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
          >
            <option value="all">{t('admin.users.all_status', 'All Status')}</option>
            <option value="approved">{t('admin.users.status_approved', 'Approved')}</option>
            <option value="pending">{t('admin.users.status_pending', 'Pending')}</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <button
            onClick={() => { setFilters({ search: '', role: 'all', organization: 'all', status: 'all' }); }}
            className="w-full h-full bg-error hover:bg-error-dark text-white rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 text-xs lg:text-sm font-black uppercase tracking-wider transition-all"
          >
            {t('common.reset', 'Reset')}
          </button>
        </div>
      </div>

      {/* User Table */}
      <div className="glass-card overflow-hidden border-white/40 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border/30">
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_name', 'Name')}</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_organization', 'Organization')}</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_email', 'Email')}</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_country', 'Country')}</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_role', 'Role')}</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_status', 'Status')}</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_stats', 'Stats')}</th>
                <th className="px-6 py-5 text-right text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">{t('admin.users.table_actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {filteredUsers.map(user => (
                <tr
                  key={user.id}
                  className={`group hover:bg-white/40 transition-colors cursor-pointer ${!user.is_approved ? 'bg-warning/[0.03]' : ''}`}
                  onClick={() => openUserDetail(user)}
                >
                  <td className="px-6 py-6 font-display">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-2xl text-muted-foreground shadow-inner group-hover:bg-white transition-colors">
                        <MdPerson />
                      </div>
                      <div>
                        <div className="text-sm font-black text-foreground uppercase tracking-tight">{user.full_name}</div>
                        <div className="text-[11px] font-medium text-muted-foreground">{user.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 font-medium">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-foreground truncate max-w-[200px]">{user.organization || t('admin.users.independent', "Independent")}</div>
                      <div className="text-[10px] text-muted-foreground italic truncate max-w-[200px]" title={user.reason}>
                        "{user.reason || t('admin.users.no_context', "No context provided")}"
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 font-medium">
                    <div className="text-[11px] font-bold text-muted-foreground truncate max-w-[150px] lowercase">{user.email}</div>
                  </td>
                  <td className="px-6 py-6 transition-all">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${user.country_id ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-muted text-muted-foreground'}`}>
                        {user.country_name || t('reports.details.global', 'Global')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-6" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="bg-white/50 border border-border/50 rounded-xl px-3 py-2 text-[11px] font-bold text-foreground focus:ring-2 focus:ring-primary/20 focus:outline-none cursor-pointer hover:bg-white transition-colors uppercase tracking-widest"
                    >
                      <option value="observer">{t('admin.users.role_observer', 'Observer')}</option>
                      <option value="investigator">{t('admin.users.role_investigator', 'Investigator')}</option>
                      <option value="admin">{t('admin.users.role_admin', 'Admin')}</option>
                    </select>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${user.is_approved ? 'bg-success animate-pulse' : 'bg-warning'}`}></div>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${user.is_approved ? 'text-success' : 'text-warning'}`}>
                        {user.is_approved ? t('admin.users.status_approved', 'Approved') : t('admin.users.status_pending', 'Pending')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/alerts?user_id=${user.id}`); }}
                        className="text-[10px] sm:text-xs font-bold font-display text-primary hover:text-primary-dark uppercase tracking-widest text-left transition-colors flex items-center gap-1"
                        title={t('admin.users.view_alerts_by_user', 'View alerts by this user')}
                      >
                        {user.alert_count || 0} {t('common.alerts', 'Alerts')}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/reports?user_id=${user.id}`); }}
                        className="text-[10px] sm:text-xs font-bold font-display text-secondary hover:text-secondary-dark uppercase tracking-widest text-left transition-colors flex items-center gap-1"
                        title={t('admin.users.view_reports_by_user', 'View reports by this user')}
                      >
                        {user.report_count || 0} {t('common.reports', 'Reports')}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-3">
                      {!user.is_approved ? (
                        <button
                          onClick={() => handleApproval(user.id, true)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-success/10 text-success text-[10px] font-black uppercase tracking-widest hover:bg-success hover:text-white transition-all active:scale-95"
                        >
                          <MdCheckCircle className="text-sm" /> {t('admin.users.action_approve', 'Approve')}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleApproval(user.id, false)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-warning/10 text-warning text-[10px] font-black uppercase tracking-widest hover:bg-warning hover:text-white transition-all active:scale-95"
                        >
                          <MdCancel className="text-sm" /> {t('admin.users.action_revoke', 'Revoke')}
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center hover:bg-error hover:text-white transition-all shadow-sm active:scale-95"
                        title={t('admin.users.delete_user_action', 'Delete User')}
                      >
                        <MdDeleteForever className="text-xl" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 text-muted-foreground/30">
                      <MdShield className="text-6xl" />
                      <p className="text-xs font-black uppercase tracking-[0.4em]">{t('admin.users.no_users', 'No users found')}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl p-8 space-y-6 animate-in zoom-in-95 duration-200 border border-error/20">
            <div className="w-16 h-16 rounded-2xl bg-error/10 flex items-center justify-center text-error text-3xl mx-auto shadow-inner">
              <MdWarning />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-black uppercase tracking-tight text-foreground">{t('admin.users.confirm_deletion', 'Confirm Deletion')}</h3>
              <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                {t('admin.users.confirm_deletion_text_1', 'Are you sure you want to')} <span className="text-error font-bold uppercase underline">{t('admin.users.confirm_deletion_text_delete', 'Delete')}</span> {t('admin.users.confirm_deletion_text_2', 'this user? This action cannot be undone.')}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <button
                onClick={() => { setIsDeleteModalOpen(false); setUserToDelete(null); }}
                className="py-4 rounded-xl border border-border/50 text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all active:scale-95"
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                onClick={confirmDelete}
                className="py-4 rounded-xl bg-error text-white text-[10px] font-black uppercase tracking-widest shadow-xl shadow-error/20 hover:bg-error-dark transition-all active:scale-95"
              >
                {t('admin.users.delete_user', 'Delete User')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
