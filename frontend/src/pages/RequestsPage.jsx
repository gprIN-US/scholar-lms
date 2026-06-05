import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { coursesAPI } from '../api/client';
import { Check, X, Clock, GraduationCap, User } from 'lucide-react';

export default function RequestsPage() {
  const qc = useQueryClient();

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['enrollmentRequests'],
    queryFn: async () => {
      const res = await coursesAPI.getMyRequests();
      return res.data;
    },
  });

  const approveMutation = useMutation({
    mutationFn: (reqId) => coursesAPI.approveRequest(reqId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enrollmentRequests'] }),
  });

  const rejectMutation = useMutation({
    mutationFn: (reqId) => coursesAPI.rejectRequest(reqId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['enrollmentRequests'] }),
  });

  const pending = requests.filter(r => r.status === 'pending');
  const handled = requests.filter(r => r.status !== 'pending');

  if (isLoading) return (
    <div className="p-8">
      <div className="space-y-3 mt-6">
        {[1,2,3].map(n => <div key={n} className="h-24 rounded-xl animate-pulse" style={{ background: 'var(--bg-secondary)' }} />)}
      </div>
    </div>
  );

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>Enrollment Requests</h1>
        <p className="mt-1" style={{ color: 'var(--text-muted)' }}>
          {pending.length} pending request{pending.length !== 1 ? 's' : ''}
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border" style={{ borderColor: 'var(--border)', borderStyle: 'dashed', background: 'var(--bg-secondary)' }}>
          <Clock size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 16px' }} />
          <p className="text-lg font-medium" style={{ color: 'var(--text-secondary)' }}>No requests yet</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Students requesting access to your private courses will appear here.</p>
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Pending</h2>
              <div className="space-y-3">
                {pending.map((req) => (
                  <RequestCard key={req.id} req={req}
                    onApprove={() => approveMutation.mutate(req.id)}
                    onReject={() => rejectMutation.mutate(req.id)}
                    approving={approveMutation.isPending}
                    rejecting={rejectMutation.isPending}
                  />
                ))}
              </div>
            </div>
          )}

          {handled.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Handled</h2>
              <div className="space-y-3">
                {handled.map((req) => (
                  <RequestCard key={req.id} req={req} handled />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function RequestCard({ req, onApprove, onReject, approving, rejecting, handled }) {
  const purposeLabel = { personal: 'Personal', school: 'School', work: 'Work' };

  return (
    <div className="p-4 rounded-xl border" style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
          style={{ background: '#d9770615', color: '#d97706' }}>
          {req.student?.first_name?.[0] || req.student?.username?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
              {req.student?.first_name ? `${req.student.first_name} ${req.student.last_name}` : req.student?.username}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#f3f4f6', color: '#6b7280' }}>
              {purposeLabel[req.purpose] || req.purpose}
            </span>
            {req.status !== 'pending' && (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: req.status === 'approved' ? '#dcfce7' : '#fff1f2', color: req.status === 'approved' ? '#15803d' : '#e11d48' }}>
                {req.status === 'approved' ? '✓ Approved' : '✗ Rejected'}
              </span>
            )}
          </div>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            Wants to join <strong style={{ color: 'var(--text-secondary)' }}>{req.course_title}</strong>
          </p>
          {req.message && (
            <p className="text-sm mt-2 p-2 rounded-lg" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
              "{req.message}"
            </p>
          )}
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {new Date(req.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        {!handled && (
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={onReject} disabled={rejecting}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ background: '#fff1f2', color: '#e11d48' }}>
              <X size={13} /> Reject
            </button>
            <button onClick={onApprove} disabled={approving}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ background: '#dcfce7', color: '#15803d' }}>
              <Check size={13} /> Approve
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
