import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams, useNavigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { coursesAPI, chaptersAPI } from '../api/client';
import { BookOpen, Plus, Edit2, Trash2, Lock, Unlock, Users, ArrowLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const isInstructor = user?.role === 'instructor';

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      const res = await coursesAPI.get(id);
      return res.data;
    },
  });

  const { data: chapters = [] } = useQuery({
    queryKey: ['chapters', id],
    queryFn: async () => {
      const res = await chaptersAPI.list(id);
      return res.data;
    },
    enabled: !!id,
  });

  const enrollMutation = useMutation({
    mutationFn: () => coursesAPI.enroll(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['course', id] });
      qc.invalidateQueries({ queryKey: ['chapters', id] });
      qc.invalidateQueries({ queryKey: ['allCourses'] });
    },
  });

  const deleteChapterMutation = useMutation({
    mutationFn: (chapterId) => chaptersAPI.delete(id, chapterId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['chapters', id] }),
  });

  const toggleVisibilityMutation = useMutation({
    mutationFn: ({ chapterId, visibility }) => chaptersAPI.update(id, chapterId, { visibility }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['chapters', id] }),
  });

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="h-40 rounded-2xl animate-pulse mb-6" style={{ background: 'var(--bg-secondary)' }} />
      </div>
    );
  }

  if (!course) return <div className="p-8">Course not found.</div>;

  const isOwner = isInstructor && course.instructor?.id === user?.id;
  const isEnrolled = course.is_enrolled;
  const canAccess = isOwner || isEnrolled;

  return (
    <div className="p-8 max-w-4xl">
      <button onClick={() => navigate('/courses')}
        className="flex items-center gap-1.5 text-sm mb-6"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}>
        <ArrowLeft size={16} /> Back to courses
      </button>

      <div className="rounded-2xl p-6 mb-6 border" style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: course.is_published ? '#dcfce7' : '#f3f4f6', color: course.is_published ? '#15803d' : '#6b7280' }}>
                {course.is_published ? 'Published' : 'Draft'}
              </span>
              {isEnrolled && <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dbeafe', color: '#1d4ed8' }}>Enrolled</span>}
            </div>
            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
              {course.title}
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>{course.description}</p>
            <div className="flex items-center gap-4 mt-3 text-sm" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1.5"><BookOpen size={14} />{chapters.length} chapters</span>
              <span className="flex items-center gap-1.5"><Users size={14} />{course.student_count} students</span>
              {!isOwner && (
                <span>by <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {course.instructor?.first_name ? `${course.instructor.first_name} ${course.instructor.last_name}` : course.instructor?.username}
                </span></span>
              )}
            </div>
          </div>
          {isOwner ? (
            <Link to={`/courses/${id}/chapters/new`}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium flex-shrink-0"
              style={{ background: '#d97706', color: 'white' }}>
              <Plus size={15} /> Add Chapter
            </Link>
          ) : !isEnrolled ? (
            <button onClick={() => enrollMutation.mutate()} disabled={enrollMutation.isPending}
              className="px-5 py-2 rounded-xl text-sm font-medium flex-shrink-0"
              style={{ background: '#d97706', color: 'white' }}>
              {enrollMutation.isPending ? 'Enrolling...' : 'Enroll Now'}
            </button>
          ) : null}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Course Content</h2>

        {chapters.length === 0 ? (
          <div className="text-center py-12 rounded-xl border" style={{ borderColor: 'var(--border)', borderStyle: 'dashed', background: 'var(--bg-secondary)' }}>
            <BookOpen size={28} style={{ color: 'var(--text-muted)', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-secondary)' }}>No chapters yet.</p>
            {isOwner && (
              <Link to={`/courses/${id}/chapters/new`}
                className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 rounded-lg text-sm font-medium"
                style={{ background: '#d97706', color: 'white' }}>
                <Plus size={13} /> Add first chapter
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {chapters.map((chapter, i) => (
              <div key={chapter.id} className="flex items-center gap-3 p-4 rounded-xl border group"
                style={{ background: 'white', borderColor: 'var(--border)' }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold flex-shrink-0"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>{chapter.title}</span>
                    <span className="flex items-center gap-1 text-xs px-1.5 py-0.5 rounded flex-shrink-0"
                      style={{ background: chapter.visibility === 'public' ? '#dcfce7' : '#f3f4f6', color: chapter.visibility === 'public' ? '#15803d' : '#6b7280' }}>
                      {chapter.visibility === 'public' ? <Unlock size={10} /> : <Lock size={10} />}
                      {chapter.visibility === 'public' ? 'Public' : 'Private'}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Updated {new Date(chapter.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isOwner ? (
                    <>
                      <button onClick={() => toggleVisibilityMutation.mutate({ chapterId: chapter.id, visibility: chapter.visibility === 'public' ? 'private' : 'public' })}
                        className="p-1.5 rounded-lg text-xs flex items-center gap-1 font-medium"
                        style={{ background: chapter.visibility === 'public' ? '#f3f4f6' : '#dcfce7', color: chapter.visibility === 'public' ? '#6b7280' : '#15803d' }}
                        title={chapter.visibility === 'public' ? 'Make private' : 'Make public'}>
                        {chapter.visibility === 'public' ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <Link to={`/courses/${id}/chapters/${chapter.id}/edit`}
                        className="p-1.5 rounded-lg"
                        style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
                        title="Edit">
                        <Edit2 size={13} />
                      </Link>
                      <button onClick={() => { if (window.confirm('Delete this chapter?')) deleteChapterMutation.mutate(chapter.id); }}
                        className="p-1.5 rounded-lg"
                        style={{ background: '#fff1f2', color: '#e11d48' }}
                        title="Delete">
                        <Trash2 size={13} />
                      </button>
                    </>
                  ) : (
                    canAccess && chapter.visibility === 'public' && (
                      <Link to={`/courses/${id}/chapters/${chapter.id}`}
                        className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg"
                        style={{ background: '#d9770615', color: '#d97706' }}>
                        Read <ChevronRight size={12} />
                      </Link>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!canAccess && !isOwner && (
          <div className="mt-4 p-4 rounded-xl text-sm text-center" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e' }}>
            Enroll in this course to access the chapters.
          </div>
        )}
      </div>
    </div>
  );
}
