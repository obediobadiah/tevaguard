import React, { useState, useEffect } from 'react';
import { userAPI, geographyAPI } from '../../utils/api';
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
  MdWarning
} from 'react-icons/md';
import { useToast } from '../../contexts/ToastContext';
const UserManagement = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);
  const [userToPurge, setUserToPurge] = useState(null);
  const [countries, setCountries] = useState([]);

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
      if (selectedUser) {
        const updated = res.data.find(u => u.id === selectedUser.id);
        if (updated) setSelectedUser(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchCountries = async () => {
    try {
      const res = await geographyAPI.getCountries({ active_only: false });
      setCountries(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchCountries();
  }, []);

  const handleUpdate = async () => {
    setIsSaving(true);
    try {
      await userAPI.updateStatus(selectedUser.id, editForm);
      await fetchUsers();
      setEditForm({}); // Reset form after successful save
      showToast("User updated successfully.", "success");
      setIsModalOpen(false);
    } catch (err) {
      console.error("Failed to update user");
      showToast("Could not update user.", "error");
    } finally {
      setIsSaving(false);
    }
  };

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
    setUserToPurge(id);
    setIsPurgeModalOpen(true);
  };

  const confirmPurge = async () => {
    if (!userToPurge) return;
    try {
      await userAPI.deleteUser(userToPurge);
      setIsPurgeModalOpen(false);
      setIsModalOpen(false);
      setUserToPurge(null);
      fetchUsers();
      showToast("User deleted successfully.", "success");
    } catch (err) {
      console.error("Failed to delete");
      showToast("Delete failed: Please try again later.", "error");
    }
  };

  const openUserDetail = (user) => {
    setSelectedUser(user);
    setEditForm({
      full_name: user.full_name,
      email: user.email,
      username: user.username,
      organization: user.organization || "",
      reason: user.reason || "",
      role: user.role,
      country_id: user.country_id || ""
    });
    setIsModalOpen(true);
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
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Loading users...</p>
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
              <h1 className="text-2xl lg:text-3xl font-black font-display text-foreground m-0 uppercase tracking-tight">Users & <span className="text-primary italic">Access</span></h1>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">Manage user accounts and permissions</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => fetchUsers(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-all active:scale-95 group disabled:opacity-50"
        >
          <MdRefresh className={`text-lg transition-transform duration-700 ${refreshing ? 'animate-spin text-primary' : 'group-hover:rotate-180'}`} />
          <span className="text-[10px] font-black uppercase tracking-widest">Refresh</span>
        </button>
      </div>

      {/* Statistics Quick-View */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
        {[
          { label: 'Total Users', value: users.length, icon: <MdPerson className="text-secondary" /> },
          { label: 'Pending Approval', value: users.filter(u => !u.is_approved).length, icon: <MdShield className="text-warning" /> },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length, icon: <MdSecurity className="text-primary" /> },
          { label: 'Investigators', value: users.filter(u => u.role === 'investigator').length, icon: <MdAdminPanelSettings className="text-info" /> },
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
            placeholder="Name, UID, or Org..."
            className="w-full bg-slate-50 border-none rounded-xl lg:rounded-2xl py-3.5 lg:py-4 pl-12 lg:pl-16 pr-6 focus:ring-4 focus:ring-primary/10 text-xs lg:text-sm font-medium transition-all"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>

        {/* Role Filter */}
        <div className="space-y-1.5">
          {/* <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Role Classification</label> */}
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="investigator">Investigator</option>
            <option value="observer">Observer</option>
          </select>
        </div>

        {/* Agency Filter */}
        <div className="space-y-1.5">
          {/* <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Agency / Context</label> */}
          <select
            value={filters.organization}
            onChange={(e) => setFilters({ ...filters, organization: e.target.value })}
            className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
          >
            {organizations.map(org => (
              <option key={org} value={org}>{org === 'all' ? 'All Organizations' : org}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}

        <div className="space-y-1.5">
          {/* <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Clearance Tier</label> */}
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="bg-slate-50 hover:bg-white border-none rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 focus:ring-2 focus:ring-error/30 text-xs lg:text-sm font-bold appearance-none cursor-pointer transition-all"
          >
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <button
            onClick={() => { setFilters({ search: '', role: 'all', organization: 'all', status: 'all' }); }}
            className="bg-error hover:bg-error-dark text-white rounded-[1.25rem] lg:rounded-xl py-3 lg:py-3.5 px-4 lg:px-5 text-xs lg:text-sm font-black uppercase tracking-wider transition-all"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Main Roster Table */}
      <div className="glass-card overflow-hidden border-white/40 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border/30">
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Name</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Organization</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Theater</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Role</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Status</th>
                <th className="px-6 py-5 text-left text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Stats</th>
                <th className="px-6 py-5 text-right text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Actions</th>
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
                      <div className="text-xs font-bold text-foreground truncate max-w-[200px]">{user.organization || "Independent"}</div>
                      <div className="text-[10px] text-muted-foreground italic truncate max-w-[200px]" title={user.reason}>
                        "{user.reason || "No context provided"}"
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6 transition-all">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${user.country_id ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-muted text-muted-foreground'}`}>
                        {user.country_name || 'Global'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-6" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="bg-white/50 border border-border/50 rounded-xl px-3 py-2 text-[11px] font-bold text-foreground focus:ring-2 focus:ring-primary/20 focus:outline-none cursor-pointer hover:bg-white transition-colors uppercase tracking-widest"
                    >
                      <option value="observer">Observer</option>
                      <option value="investigator">Investigator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${user.is_approved ? 'bg-success animate-pulse' : 'bg-warning'}`}></div>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${user.is_approved ? 'text-success' : 'text-warning'}`}>
                        {user.is_approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/alerts?user_id=${user.id}`); }}
                        className="text-[10px] sm:text-xs font-bold font-display text-primary hover:text-primary-dark uppercase tracking-widest text-left transition-colors flex items-center gap-1"
                        title="View User's Alerts"
                      >
                        {user.alert_count || 0} Alerts
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/reports?user_id=${user.id}`); }}
                        className="text-[10px] sm:text-xs font-bold font-display text-secondary hover:text-secondary-dark uppercase tracking-widest text-left transition-colors flex items-center gap-1"
                        title="View User's Reports"
                      >
                        {user.report_count || 0} Reports
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-3">

                      {!user.is_approved ? (
                        <button><MdCheckCircle className="text-sm" /> Approve
                        </button>
                      ) : (
                        <button
                          onClick={() => handleApproval(user.id, false)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-warning/10 text-warning text-[10px] font-black uppercase tracking-widest hover:bg-warning hover:text-white transition-all active:scale-95"
                        >
                          <MdCancel className="text-sm" /> Revoke
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(user.id)}
                        className="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center hover:bg-error hover:text-white transition-all shadow-sm active:scale-95"
                        title="Delete User"
                      >
                        <MdDeleteForever className="text-xl" />
                      </button>


                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 text-muted-foreground/30">
                      <MdShield className="text-6xl" />
                      <p className="text-xs font-black uppercase tracking-[0.4em]">Zero records found in Roster</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail Modal */}
      {
        isModalOpen && selectedUser && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-8 py-6 border-b border-border/50 flex items-center justify-between bg-white">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl">
                    <MdPerson />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground leading-tight">{selectedUser.full_name}</h2>
                    <p className="text-xs text-muted-foreground">Internal Database Record: #{selectedUser.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground"
                >
                  <MdCancel className="text-2xl" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-8 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">Full Name</label>
                      <input
                        type="text"
                        value={editForm.full_name || ""}
                        onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                        className="w-full bg-white border border-border/50 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">Email Address</label>
                      <input
                        type="email"
                        value={editForm.email || ""}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full bg-white border border-border/50 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">Username</label>
                      <input
                        type="text"
                        value={editForm.username || ""}
                        onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                        className="w-full bg-white border border-border/50 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">Organization</label>
                      <input
                        type="text"
                        value={editForm.organization || ""}
                        onChange={(e) => setEditForm({ ...editForm, organization: e.target.value })}
                        className="w-full bg-white border border-border/50 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">Access Role</label>
                      <select
                        value={editForm.role || "observer"}
                        onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                        className="w-full bg-white border border-border/50 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                      >
                        <option value="observer">Observer</option>
                        <option value="investigator">Investigator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">Regional Theater (Jurisdiction)</label>
                      <select
                        value={editForm.country_id || "null"}
                        onChange={(e) => setEditForm({ ...editForm, country_id: e.target.value === "null" ? null : parseInt(e.target.value) })}
                        className="w-full bg-white border border-border/50 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                      >
                        <option value="null">Unassigned / Global Hub</option>
                        {countries.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-primary block mb-1">Force Password Reset</label>
                      <input
                        type="password"
                        placeholder="Enter new complex password..."
                        onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                        className="w-full bg-primary/[0.03] border border-primary/20 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">Registration Reason</label>
                  <textarea
                    value={editForm.reason || ""}
                    onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                    rows="3"
                    className="w-full bg-white border border-border/50 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all resize-none"
                  />
                </div>

                {/* Status Toggle */}
                <div className="p-4 rounded-xl bg-muted/20 border border-border/30 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-foreground">Status</p>
                    <p className="text-[11px] text-muted-foreground">User is currently {selectedUser.is_approved ? 'APPROVED' : 'PENDING'}</p>
                  </div>
                  <button
                    onClick={() => handleApproval(selectedUser.id, !selectedUser.is_approved)}
                    className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${selectedUser.is_approved
                      ? 'bg-warning/10 text-warning hover:bg-warning hover:text-white'
                      : 'bg-success/10 text-success hover:bg-success hover:text-white'
                      }`}
                  >
                    {selectedUser.is_approved ? 'Suspend User' : 'Approve User'}
                  </button>
                </div>
              </div>

              <div className="px-8 py-6 bg-muted/30 border-t border-border/50 flex justify-between items-center">
                <button
                  onClick={() => handleDelete(selectedUser.id)}
                  className="text-xs font-bold text-error flex items-center gap-1.5 hover:underline"
                >
                  <MdDeleteForever className="text-lg" /> Delete User
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-2.5 rounded-xl border border-border/50 text-xs font-bold hover:bg-white transition-all shadow-sm"
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleUpdate}
                    disabled={isSaving}
                    className="px-8 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }

      {/* Purge Confirmation Modal */}
      {
        isPurgeModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl p-8 space-y-6 animate-in zoom-in-95 duration-200 border border-error/20">
              <div className="w-16 h-16 rounded-2xl bg-error/10 flex items-center justify-center text-error text-3xl mx-auto shadow-inner">
                <MdWarning />
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-xl font-black uppercase tracking-tight text-foreground">Confirm Deletion</h3>
                <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                  Are you sure you want to <span className="text-error font-bold uppercase underline">Delete</span> this user? This action cannot be undone.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <button
                  onClick={() => { setIsPurgeModalOpen(false); setUserToPurge(null); }}
                  className="py-4 rounded-xl border border-border/50 text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmPurge}
                  className="py-4 rounded-xl bg-error text-white text-[10px] font-black uppercase tracking-widest shadow-xl shadow-error/20 hover:bg-error-dark transition-all active:scale-95"
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default UserManagement;
