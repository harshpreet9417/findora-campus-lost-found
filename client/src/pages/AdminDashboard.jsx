import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import {
  Settings,
  Users,
  Shield,
  Activity,
  Search,
  CheckCircle,
  FileText,
} from 'lucide-react';

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [searchUser, setSearchUser] = useState('');
  const [activeTab, setActiveTab] = useState('approvals'); // 'approvals', 'users', or 'logs'
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [metricsRes, usersRes, itemsRes, logsRes] = await Promise.all([
        adminAPI.getMetrics(),
        adminAPI.getAllUsers({ search: searchUser.trim() || undefined }),
        adminAPI.getItemsForApproval(),
        adminAPI.getAuditLogs({ limit: 25 }),
      ]);

      if (metricsRes.data.success) setMetrics(metricsRes.data.summary);
      if (usersRes.data.success) setUsers(usersRes.data.users);
      if (itemsRes.data.success) setItems(itemsRes.data.items);
      if (logsRes.data.success) setAuditLogs(logsRes.data.logs);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [searchUser]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating user role');
    }
  };

  const handleItemApproval = async (itemId, approvalStatus) => {
    try {
      await adminAPI.reviewItemApproval(itemId, approvalStatus);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating item approval');
    }
  };

  const pendingItemsCount = items.filter((i) => i.approvalStatus === 'pending').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold uppercase tracking-wider mb-2">
          <Settings className="w-3.5 h-3.5" />
          Campus Security &amp; Control
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          System Administration Console
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage platform roles, audit trails, and campus-wide lost &amp; found activities.
        </p>
      </div>

      {/* Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase">Total Users</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{metrics.totalUsers}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase">Items Reported</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{metrics.totalItems}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase">Total Claims</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{metrics.totalClaims}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase">Audit Records</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{metrics.totalAuditLogs}</p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('approvals')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'approvals'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Report Approvals
          {pendingItemsCount > 0 && (
            <span className="px-2 py-0.5 text-[10px] rounded-full bg-red-600 text-white font-extrabold">
              {pendingItemsCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'users'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          User Role Management
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'logs'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          System Audit Trail
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading admin records...</div>
      ) : activeTab === 'approvals' ? (
        /* Report Approvals Queue */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900 text-base">
                Pending &amp; Recent Item Reports
              </h2>
              <p className="text-xs text-slate-500">
                New reports stay hidden from public listings until approved here.
              </p>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No item reports found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Item Title</th>
                    <th className="py-3 px-4">Type &amp; Location</th>
                    <th className="py-3 px-4">Reported By</th>
                    <th className="py-3 px-4">Approval Status</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-800">{item.title}</p>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{item.description}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white mr-1.5 ${
                            item.type === 'lost' ? 'bg-rose-600' : 'bg-emerald-600'
                          }`}
                        >
                          {item.type}
                        </span>
                        <span className="text-slate-600">{item.location}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {item.reportedBy?.name || 'Unknown'}
                        {item.reportedBy?.studentId && (
                          <span className="block text-[10px] font-mono text-slate-400">
                            {item.reportedBy.studentId}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            item.approvalStatus === 'approved' || !item.approvalStatus
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.approvalStatus === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.approvalStatus || 'approved'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {item.approvalStatus !== 'approved' && (
                            <button
                              onClick={() => handleItemApproval(item._id, 'approved')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold"
                            >
                              ✓ Approve
                            </button>
                          )}
                          {item.approvalStatus !== 'rejected' && (
                            <button
                              onClick={() => handleItemApproval(item._id, 'rejected')}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold"
                            >
                              ✕ Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeTab === 'users' ? (
        /* User Management */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              placeholder="Search user name, email, or Roll No..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Student ID / Roll No</th>
                  <th className="py-3 px-4">Current Role</th>
                  <th className="py-3 px-4">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold text-slate-800">{u.name}</td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{u.studentId || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'moderator'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="py-1 px-2 border border-slate-200 rounded-lg text-xs font-semibold outline-none bg-white focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="student">Student</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Audit Logs */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Target Type</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {log.actor?.name || 'System'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{log.targetType}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 truncate max-w-xs">
                      {JSON.stringify(log.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
