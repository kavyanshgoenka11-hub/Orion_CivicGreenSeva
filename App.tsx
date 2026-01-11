
import React, { useState, useEffect, useMemo } from 'react';
import { User, CivicIssue, IssueStatus, IssueCategory, IssuePriority } from './types';
import Layout from './components/Layout';
import IssueCard from './components/IssueCard';
import ReportModal from './components/ReportModal';
import { Icons, COLORS } from './constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const INITIAL_ISSUES: CivicIssue[] = [
  {
    id: '1',
    title: 'Overflowing dustbin near Central Mall',
    description: 'The community trash bin has not been emptied for 3 days. Foul smell spreading in the area.',
    category: IssueCategory.WASTE,
    status: IssueStatus.PENDING,
    priority: IssuePriority.HIGH,
    location: { lat: 40.7128, lng: -74.0060 },
    image: 'https://picsum.photos/seed/waste1/800/450',
    reporterId: 'u1',
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
    votes: 12,
    slaDays: 2
  },
  {
    id: '2',
    title: 'Massive pothole on Main Street',
    description: 'Dangerous pothole right in the middle of the road. Causing traffic jams and potential accidents.',
    category: IssueCategory.ROAD,
    status: IssueStatus.IN_PROGRESS,
    priority: IssuePriority.CRITICAL,
    location: { lat: 40.7120, lng: -74.0065 },
    image: 'https://picsum.photos/seed/road1/800/450',
    reporterId: 'u2',
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now() - 43200000,
    votes: 45,
    slaDays: 5
  },
  {
    id: '3',
    title: 'Streetlights out in Ward 5',
    description: 'The entire block from 5th to 8th avenue has no streetlights working. Safety concern.',
    category: IssueCategory.ELECTRICITY,
    status: IssueStatus.RESOLVED,
    priority: IssuePriority.MEDIUM,
    location: { lat: 40.7135, lng: -74.0070 },
    image: 'https://picsum.photos/seed/light1/800/450',
    reporterId: 'u3',
    createdAt: Date.now() - 259200000,
    updatedAt: Date.now() - 86400000,
    votes: 8,
    slaDays: 3
  }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User>({
    id: 'u1',
    name: 'Alex Citizen',
    role: 'citizen',
    points: 450,
    reportsCount: 12
  });

  const [issues, setIssues] = useState<CivicIssue[]>(INITIAL_ISSUES);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [filter, setFilter] = useState<IssueCategory | 'All'>('All');

  // Stats for Admin
  const stats = useMemo(() => {
    const categoryCounts = issues.reduce((acc: any, issue) => {
      acc[issue.category] = (acc[issue.category] || 0) + 1;
      return acc;
    }, {});

    const statusCounts = issues.reduce((acc: any, issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
      return acc;
    }, {});

    return {
      categoryData: Object.keys(categoryCounts).map(k => ({ name: k, count: categoryCounts[k] })),
      statusData: Object.keys(statusCounts).map(k => ({ name: k, value: statusCounts[k] })),
      total: issues.length,
      pending: statusCounts[IssueStatus.PENDING] || 0,
      resolved: statusCounts[IssueStatus.RESOLVED] || 0
    };
  }, [issues]);

  const filteredIssues = issues.filter(issue => filter === 'All' || issue.category === filter);

  const handleCreateIssue = (data: any) => {
    const newIssue: CivicIssue = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      status: IssueStatus.PENDING,
      votes: 0,
      slaDays: 3,
      reporterId: user.id,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setIssues([newIssue, ...issues]);
    setIsReportModalOpen(false);
    setUser({ ...user, points: user.points + 50, reportsCount: user.reportsCount + 1 });
  };

  const handleStatusChange = (id: string, newStatus: IssueStatus) => {
    setIssues(issues.map(i => i.id === id ? { ...i, status: newStatus, updatedAt: Date.now() } : i));
  };

  const handleVote = (id: string) => {
    setIssues(issues.map(i => i.id === id ? { ...i, votes: i.votes + 1 } : i));
  };

  const handleSwitchView = () => {
    setUser({
      ...user,
      role: user.role === 'citizen' ? 'authority' : 'citizen',
      name: user.role === 'citizen' ? 'Admin Officer' : 'Alex Citizen'
    });
  };

  return (
    <Layout user={user} onLogout={() => {}} onSwitchView={handleSwitchView}>
      {user.role === 'citizen' ? (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Welcome & Stats */}
          <section className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl p-6 sm:p-10 text-white shadow-xl shadow-emerald-200">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">Hello, {user.name}! 👋</h2>
                <p className="opacity-90 max-w-md">Help us make your city cleaner and greener. Every report counts towards a better future.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 min-w-[100px]">
                  <p className="text-2xl font-bold">{user.points}</p>
                  <p className="text-[10px] uppercase font-bold tracking-widest opacity-80">Eco Points</p>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 min-w-[100px]">
                  <p className="text-2xl font-bold">{user.reportsCount}</p>
                  <p className="text-[10px] uppercase font-bold tracking-widest opacity-80">Reports</p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => setIsReportModalOpen(true)}
              className="mt-8 px-8 py-4 bg-white text-emerald-600 rounded-xl font-bold shadow-lg hover:bg-emerald-50 transition-all transform hover:scale-105"
            >
              Report a New Issue
            </button>
          </section>

          {/* Issue List */}
          <section>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
              <h3 className="text-xl font-bold text-slate-800">Recent Reports Nearby</h3>
              <div className="flex gap-2 overflow-x-auto pb-2 w-full sm:w-auto">
                {['All', ...Object.values(IssueCategory)].map(c => (
                  <button 
                    key={c}
                    onClick={() => setFilter(c as any)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      filter === c ? 'bg-emerald-500 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredIssues.map(issue => (
                <IssueCard 
                  key={issue.id} 
                  issue={issue} 
                  onVote={handleVote}
                />
              ))}
              {filteredIssues.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                  <p className="text-slate-400">No issues found in this category.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Admin Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                  <Icons.Map />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Reports</span>
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
              <div className="flex items-center gap-1 text-emerald-500 text-xs mt-1">
                <Icons.TrendUp /> <span>+12% from last week</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
                  <Icons.Alert />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Tasks</span>
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.pending}</p>
              <p className="text-xs text-slate-400 mt-1">Require immediate attention</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-emerald-50 text-emerald-500 rounded-lg">
                  <Icons.Check />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resolution Rate</span>
              </div>
              <p className="text-3xl font-bold text-slate-800">{Math.round((stats.resolved / stats.total) * 100) || 0}%</p>
              <p className="text-xs text-slate-400 mt-1">Avg response time: 2.4 days</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Issues by Category</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.categoryData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="count" fill={COLORS.primary} radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Status Breakdown</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={[COLORS.warning, COLORS.secondary, COLORS.primary, COLORS.danger][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Management Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Issue Management</h3>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Live Updates</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Issue Details</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Priority</th>
                    <th className="px-6 py-4">Reported</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {issues.map(issue => (
                    <tr key={issue.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={issue.image} className="w-10 h-10 rounded-lg object-cover" alt="" />
                          <div>
                            <p className="text-sm font-semibold text-slate-800 line-clamp-1">{issue.title}</p>
                            <p className="text-xs text-slate-500">ID: {issue.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-600">{issue.category}</span>
                      </td>
                      <td className="px-6 py-4">
                        <select 
                          value={issue.status}
                          onChange={(e) => handleStatusChange(issue.id, e.target.value as IssueStatus)}
                          className="bg-slate-100 border-none text-[11px] font-bold py-1 px-2 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                          {Object.values(IssueStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase ${
                          issue.priority === IssuePriority.CRITICAL ? 'text-red-500' :
                          issue.priority === IssuePriority.HIGH ? 'text-orange-500' :
                          'text-slate-400'
                        }`}>
                          {issue.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-500">{new Date(issue.createdAt).toLocaleDateString()}</span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-xs font-semibold text-blue-600 hover:text-blue-800">Assign Worker</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {isReportModalOpen && (
        <ReportModal 
          onClose={() => setIsReportModalOpen(false)} 
          onSubmit={handleCreateIssue} 
        />
      )}
    </Layout>
  );
};

export default App;
