
import React from 'react';
import { CivicIssue, IssueStatus, IssuePriority } from '../types';

interface IssueCardProps {
  issue: CivicIssue;
  isAdmin?: boolean;
  onStatusChange?: (id: string, status: IssueStatus) => void;
  onVote?: (id: string) => void;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue, isAdmin, onStatusChange, onVote }) => {
  const getStatusColor = (status: IssueStatus) => {
    switch (status) {
      case IssueStatus.PENDING: return 'bg-amber-100 text-amber-700 border-amber-200';
      case IssueStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-700 border-blue-200';
      case IssueStatus.RESOLVED: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case IssueStatus.REJECTED: return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getPriorityColor = (priority: IssuePriority) => {
    switch (priority) {
      case IssuePriority.CRITICAL: return 'text-red-600 font-bold';
      case IssuePriority.HIGH: return 'text-orange-600';
      case IssuePriority.MEDIUM: return 'text-amber-600';
      default: return 'text-emerald-600';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-video relative overflow-hidden bg-slate-100">
        {issue.image ? (
          <img src={issue.image} alt={issue.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">No Image</div>
        )}
        <div className="absolute top-2 left-2">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(issue.status)}`}>
            {issue.status}
          </span>
        </div>
        <div className="absolute top-2 right-2">
          <span className="px-2 py-0.5 rounded-full bg-white/90 text-[10px] font-bold text-slate-700 shadow-sm">
            {issue.category}
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-slate-800 line-clamp-1">{issue.title || 'Civic Issue'}</h3>
          <span className={`text-[11px] font-semibold ${getPriorityColor(issue.priority)}`}>
            {issue.priority}
          </span>
        </div>
        
        <p className="text-sm text-slate-500 line-clamp-2 mb-4 h-10">
          {issue.description}
        </p>
        
        <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-50">
          <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
          
          <div className="flex gap-2">
            {!isAdmin ? (
              <button 
                onClick={() => onVote?.(issue.id)}
                className="flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-600 rounded-md hover:bg-emerald-100 transition-colors"
              >
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" /></svg>
                {issue.votes}
              </button>
            ) : (
              <select 
                value={issue.status}
                onChange={(e) => onStatusChange?.(issue.id, e.target.value as IssueStatus)}
                className="bg-slate-50 border-none text-[11px] py-1 px-2 rounded font-semibold text-slate-600 cursor-pointer"
              >
                {Object.values(IssueStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueCard;
