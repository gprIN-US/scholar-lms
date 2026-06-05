import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { coursesAPI } from '../api/client';
import { BookOpen, Users, Plus, Edit2, Trash2, GraduationCap, ChevronRight, Lock, Unlock } from 'lucide-react';

export default function CoursesPage() {
  const { user } = useAuthStore();
  const isInstructor = user?.role === 'instructor';
  const qc = useQueryClient();
  const [requestModal, setRequestModal] = useState(null);
  const [requestForm, setRequestForm] = useState({ purpose: 'personal', message: '' });
  const [unenrollModal, setUnenrollModal] = useState(null);
  const [dropReason, setDropReason] = useState('');

  const { data: courses = [], isLoading } = useQuery({
    queryKey: isInstructor ? ['instructorCourses'] : ['allCourses'],
    queryFn: async () => {
      const res = isInstructor ? await coursesAPI.getInstructorCourses() : await coursesAPI.getAll();
      return res.data;
    },
  });

  const enrollMutation = useMutation({
    mutationFn: (id) => coursesAPI.enroll(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['allCourses'] }),
  });

  const requestMutation = useMutation({
    mutationFn: ({ id, data }) => coursesAPI.requestEnrollment(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['allCourses'] });
      setRequestModal(null);
      setRequestForm({ purpose: 'personal', message: '' });
    },
  });

  const unenrollMutation = useMutation({
    mutationFn: ({ id, reason }) => coursesAPI.unenroll(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['allCourses'] });
      setUnenrollModal(null);
      setDropReason('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => coursesAPI.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['instructorCourses'] }),
  });

  if (isLoading) return (
    <div className="p-8">
      <div className="grid grid-cols-3 gap-4 mt-6">
        {[1,2,3].map(n => <div key={n} className="h-48 rounded-xl animate-pulse" style={{ background: 'var(--bg-secondary)' }} />)}
      </div>
    </div>
  );

  return (
    <div className="p-8 max-w-6xl">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>
            {isInstructor ? 'My Courses' : 'Browse Courses'}
          </h1>
          <p className="mt-1" style={{ color: 'var(--text-muted)' }}>{courses.length} course{courses.length !== 1 ? 's' : ''} available</p>
        </div>
        {isInstructor && (
          <Link to="/courses/new" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium" style={{ background: '#d97706', color: 'white' }}>
            <Plus size={16} /> New Course
          </Link>
        )}
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border" style={{ borderColor: 'var(--border)', borderStyle: 'dashed', background: 'var(--bg-secondary)' }}>
          <BookOpen size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 16px' }} />
          <p className="text-lg font-medium" style={{ color: 'var(--text-secondary)' }}>No courses yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} isInstructor={isInstructor}
              onEnroll={() => enrollMutation.mutate(course.id)}
              onRequestEnroll={() => setRequestModal(course)}
              onUnenroll={() => { setUnenrollModal(course); setDropReason(''); }}
              onDelete={() => { if (window.confirm('Delete this course?')) deleteMutation.mutate(course.id); }}
            />
          ))}
        </div>
      )}

      {requestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ background: 'white' }}>
            <h2 className="text-xl font-bold mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>Request Access</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
              <strong>{requestModal.title}</strong> is a private course. Your request will be reviewed by the instructor.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>What is this for?</label>
              <div className="grid grid-cols-3 gap-2">
                {[['personal', 'Personal'], ['school', 'School'], ['work', 'Work']].map(([val, label]) => (
                  <button key={val} onClick={() => setRequestForm({ ...requestForm, purpose: val })}
                    className="py-2 rounded-lg text-sm font-medium border-2 transition-all"
                    style={{ borderColor: requestForm.purpose === val ? '#d97706' : 'var(--border)', background: requestForm.purpose === val ? '#fffbeb' : 'white', color: requestForm.purpose === val ? '#d97706' : 'var(--text-secondary)' }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-5">
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Message to instructor <span style={{ color: 'var(--text-muted)' }}>(optional)</span>
              </label>
              <textarea value={requestForm.message} onChange={(e) => setRequestForm({ ...requestForm, message: e.target.value })}
                rows={3} placeholder="Why do you want to join this course?"
                className="w-full px-4 py-3 rounded-lg text-sm outline-none resize-none"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                onFocus={(e) => e.target.style.borderColor = '#d97706'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setRequestModal(null)} className="flex-1 py-2 rounded-lg text-sm" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>Cancel</button>
              <button onClick={() => requestMutation.mutate({ id: requestModal.id, data: requestForm })}
                disabled={requestMutation.isPending}
                className="flex-1 py-2 rounded-lg text-sm font-medium" style={{ background: '#d97706', color: 'white' }}>
                {requestMutation.isPending ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {unenrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ background: 'white' }}>
            <h2 className="text-xl font-bold mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>Drop this course?</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>You will lose access to all chapters in <strong>{unenrollModal.title}</strong>.</p>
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
              <button onClick={() => setUnenrollModal(null)} className="flex-1 py-2 rounded-lg text-sm" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>Keep enrolled</button>
              <button onClick={() => unenrollMutation.mutate({ id: unenrollModal.id, reason: dropReason })}
                disabled={unenrollMutation.isPending}
                className="flex-1 py-2 rounded-lg text-sm font-medium" style={{ background: '#e11d48', color: 'white' }}>
                {unenrollMutation.isPending ? 'Dropping...' : 'Yes, drop course'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CourseCard({ course, isInstructor, onEnroll, onRequestEnroll, onUnenroll, onDelete }) {
  const chapters = course.chapters || [];
  const publicChapters = chapters.filter(c => c.visibility === 'public').length;
  const colors = ['#d97706', '#7c3aed', '#0891b2', '#16a34a', '#dc2626', '#ea580c'];
  const color = colors[course.id % colors.length];

  return (
    <div className="rounded-2xl border overflow-hidden transition-all hover:shadow-md" style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
      <div className="h-2" style={{ background: color }} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
            <GraduationCap size={20} style={{ color }} />
          </div>
          <div className="flex items-center gap-1.5">
            {course.is_private && (
              <span className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1" style={{ background: '#f3f4f6', color: '#6b7280' }}>
                <Lock size={10} /> Private
              </span>
            )}
            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: course.is_published ? '#dcfce7' : '#f3f4f6', color: course.is_published ? '#15803d' : '#6b7280' }}>
              {course.is_published ? 'Published' : 'Draft'}
            </span>
          </div>
        </div>
        <Link to={`/courses/${course.id}`}>
          <h3 className="font-semibold mb-2 leading-snug hover:underline" style={{ color: 'var(--text-primary)', fontFamily: 'Playfair Display, serif', fontSize: '1.05rem' }}>{course.title}</h3>
        </Link>
        <p className="text-sm line-clamp-2 mb-4" style={{ color: 'var(--text-muted)' }}>{course.description}</p>
        <div className="flex items-center gap-3 mb-4 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span className="flex items-center gap-1"><BookOpen size={12} />{chapters.length} chapters</span>
          <span className="flex items-center gap-1">{course.is_private ? <Lock size={12} /> : <Unlock size={12} />}{publicChapters} public</span>
          {isInstructor && <span className="flex items-center gap-1"><Users size={12} />{course.student_count} students</span>}
        </div>
        {!isInstructor && (
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
            by <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              {course.instructor?.first_name ? `${course.instructor.first_name} ${course.instructor.last_name}` : course.instructor?.username}
            </span>
          </p>
        )}
        <div className="flex items-center gap-2">
          <Link to={`/courses/${course.id}`} className="flex-1 text-center py-2 rounded-lg text-sm font-medium" style={{ background: `${color}15`, color }}>
            View Course
          </Link>
          {isInstructor ? (
            <>
              <Link to={`/courses/${course.id}`} className="p-2 rounded-lg" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}><Edit2 size={14} /></Link>
              <button onClick={onDelete} className="p-2 rounded-lg" style={{ background: '#fff1f2', color: '#e11d48' }}><Trash2 size={14} /></button>
            </>
          ) : course.is_enrolled ? (
            <button onClick={onUnenroll} className="px-3 py-2 rounded-lg text-xs font-medium" style={{ background: '#fff1f2', color: '#e11d48' }}>Drop</button>
          ) : course.is_private ? (
            course.request_status === 'pending' ? (
              <span className="px-3 py-2 rounded-lg text-xs font-medium" style={{ background: '#fffbeb', color: '#d97706' }}>Pending</span>
            ) : course.request_status === 'rejected' ? (
              <span className="px-3 py-2 rounded-lg text-xs" style={{ background: '#fff1f2', color: '#e11d48' }}>Rejected</span>
            ) : (
              <button onClick={onRequestEnroll} className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1" style={{ background: '#1a1915', color: 'white' }}>
                <Lock size={11} /> Request
              </button>
            )
          ) : (
            <button onClick={onEnroll} className="px-3 py-2 rounded-lg text-sm font-medium" style={{ background: '#d97706', color: 'white' }}>Enroll</button>
          )}
        </div>
        {!isInstructor && course.is_enrolled && (
          <div className="mt-2 text-center text-xs py-1.5 rounded-lg" style={{ background: '#dcfce7', color: '#15803d' }}>✓ Enrolled</div>
        )}
      </div>
    </div>
  );
}
