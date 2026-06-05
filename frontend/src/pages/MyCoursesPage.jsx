import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { coursesAPI } from '../api/client';
import { BookOpen, GraduationCap, ChevronRight, Lock, Clock } from 'lucide-react';
import { useState } from 'react';

export default function MyCoursesPage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [unenrollModal, setUnenrollModal] = useState(null);
  const [dropReason, setDropReason] = useState('');

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['myCourses'],
    queryFn: async () => {
      const res = await coursesAPI.getMyCourses();
      return res.data;
    },
  });

  const unenrollMutation = useMutation({
    mutationFn: ({ id, reason }) => coursesAPI.unenroll(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['myCourses'] });
      setUnenrollModal(null);
      setDropReason('');
    },
  });

  if (isLoading) return (
    <div className="p-8">
      <div className="space-y-3 mt-6">
        {[1,2,3].map(n => <div key={n} className="h-24 rounded-xl animate-pulse" style={{ background: 'var(--bg-secondary)' }} />)}
      </div>
    </div>
  );

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>My Courses</h1>
        <p className="mt-1" style={{ color: 'var(--text-muted)' }}>Courses you are enrolled in</p>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border" style={{ borderColor: 'var(--border)', borderStyle: 'dashed', background: 'var(--bg-secondary)' }}>
          <BookOpen size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 16px' }} />
          <p className="text-lg font-medium" style={{ color: 'var(--text-secondary)' }}>No courses yet</p>
          <p className="text-sm mt-1 mb-4" style={{ color: 'var(--text-muted)' }}>Browse courses and enroll to get started.</p>
          <Link to="/courses" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium" style={{ background: '#d97706', color: 'white' }}>
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => {
            const chapters = course.chapters || [];
            const publicChapters = chapters.filter(c => c.visibility === 'public');
            const colors = ['#d97706', '#7c3aed', '#0891b2', '#16a34a', '#dc2626', '#ea580c'];
            const color = colors[course.id % colors.length];
            return (
              <div key={course.id} className="flex items-center gap-4 p-4 rounded-xl border transition-all"
                style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = color}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
                  <GraduationCap size={22} style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-semibold truncate" style={{ color: 'var(--text-primary)', fontFamily: 'Playfair Display, serif' }}>{course.title}</h3>
                    {course.is_private && (
                      <span className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1 flex-shrink-0" style={{ background: '#f3f4f6', color: '#6b7280' }}>
                        <Lock size={10} /> Private
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <span className="flex items-center gap-1"><BookOpen size={11} />{publicChapters.length} chapters available</span>
                    <span>by {course.instructor?.first_name ? `${course.instructor.first_name} ${course.instructor.last_name}` : course.instructor?.username}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => { setUnenrollModal(course); setDropReason(''); }}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium"
                    style={{ background: '#fff1f2', color: '#e11d48' }}>
                    Drop
                  </button>
                  <Link to={`/courses/${course.id}`}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium"
                    style={{ background: `${color}15`, color }}>
                    Continue <ChevronRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {unenrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ background: 'white' }}>
            <h2 className="text-xl font-bold mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>Drop this course?</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
              You will lose access to all chapters in <strong>{unenrollModal.title}</strong>.
            </p>
            <div className="mb-5">
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Reason for leaving <span style={{ color: 'var(--text-muted)' }}>(optional)</span>
              </label>
              <textarea value={dropReason} onChange={(e) => setDropReason(e.target.value)}
                rows={3} placeholder="Let the instructor know why you're leaving..."
                className="w-full px-4 py-3 rounded-lg text-sm outline-none resize-none"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                onFocus={(e) => e.target.style.borderColor = '#d97706'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setUnenrollModal(null)} className="flex-1 py-2 rounded-lg text-sm"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                Keep enrolled
              </button>
              <button onClick={() => unenrollMutation.mutate({ id: unenrollModal.id, reason: dropReason })}
                disabled={unenrollMutation.isPending}
                className="flex-1 py-2 rounded-lg text-sm font-medium"
                style={{ background: '#e11d48', color: 'white' }}>
                {unenrollMutation.isPending ? 'Dropping...' : 'Yes, drop course'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
