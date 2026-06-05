import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import useAuthStore from '../stores/authStore';
import { coursesAPI } from '../api/client';
import { BookOpen, Users, Plus, TrendingUp, Clock, ChevronRight, GraduationCap } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const isInstructor = user?.role === 'instructor';

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['myCourses'],
    queryFn: async () => {
      const res = await coursesAPI.getMyCourses();
      return res.data;
    },
  });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = user?.first_name || user?.username;

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <p className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
          {greeting()}, {displayName} 👋
        </h1>
        <p className="mt-1" style={{ color: 'var(--text-muted)' }}>
          {isInstructor
            ? 'Manage your courses and track student progress.'
            : 'Continue learning where you left off.'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={<BookOpen size={20} />}
          label={isInstructor ? 'Courses Created' : 'Courses Enrolled'}
          value={courses.length}
          color="#d97706"
          delay="stagger-1"
        />
        <StatCard
          icon={<Users size={20} />}
          label={isInstructor ? 'Total Students' : 'Chapters Accessible'}
          value={
            isInstructor
              ? courses.reduce((acc, c) => acc + (c.student_count || 0), 0)
              : courses.reduce((acc, c) => acc + (c.chapters?.filter(ch => ch.visibility === 'public').length || 0), 0)
          }
          color="#16a34a"
          delay="stagger-2"
        />
        <StatCard
          icon={<TrendingUp size={20} />}
          label={isInstructor ? 'Published Courses' : 'In Progress'}
          value={isInstructor ? courses.filter((c) => c.is_published).length : courses.length}
          color="#7c3aed"
          delay="stagger-3"
        />
      </div>

      {/* Recent courses */}
      <div className="animate-fade-in stagger-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>
            {isInstructor ? 'Your Courses' : 'Enrolled Courses'}
          </h2>
          <div className="flex items-center gap-2">
            {isInstructor && (
              <Link
                to="/courses/new"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
                style={{ background: '#d97706', color: 'white' }}
              >
                <Plus size={14} />
                New Course
              </Link>
            )}
            <Link to="/courses" className="text-sm flex items-center gap-1" style={{ color: '#d97706' }}>
              View all <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 rounded-xl animate-pulse" style={{ background: 'var(--bg-secondary)' }} />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState isInstructor={isInstructor} />
        ) : (
          <div className="space-y-3">
            {courses.slice(0, 5).map((course) => (
              <CourseRow key={course.id} course={course} isInstructor={isInstructor} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, delay }) {
  return (
    <div
      className={`p-5 rounded-xl border animate-fade-in ${delay}`}
      style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}15`, color }}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'Playfair Display, serif' }}>
        {value}
      </p>
      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
    </div>
  );
}

function CourseRow({ course, isInstructor }) {
  const chapters = course.chapters || [];
  const publicCount = chapters.filter((c) => c.visibility === 'public').length;

  return (
    <Link
      to={`/courses/${course.id}`}
      className="flex items-center gap-4 p-4 rounded-xl border transition-all group"
      style={{ background: 'white', borderColor: 'var(--border)' }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d97706'}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: '#d9770615' }}
      >
        <GraduationCap size={18} style={{ color: '#d97706' }} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>
          {course.title}
        </h3>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {chapters.length} chapters
          </span>
          {isInstructor && (
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {course.student_count} students
            </span>
          )}
          <span
            className="text-xs px-1.5 py-0.5 rounded"
            style={{
              background: course.is_published ? '#dcfce7' : '#f3f4f6',
              color: course.is_published ? '#16a34a' : '#6b7280',
            }}
          >
            {course.is_published ? 'Published' : 'Draft'}
          </span>
        </div>
      </div>
      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} className="group-hover:text-amber-600 transition-colors" />
    </Link>
  );
}

function EmptyState({ isInstructor }) {
  return (
    <div
      className="text-center py-16 rounded-xl border"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)', borderStyle: 'dashed' }}
    >
      <BookOpen size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
      <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>
        {isInstructor ? 'No courses yet' : 'Not enrolled in any courses'}
      </p>
      <p className="text-sm mt-1 mb-4" style={{ color: 'var(--text-muted)' }}>
        {isInstructor ? 'Create your first course to get started.' : 'Browse available courses and join one.'}
      </p>
      <Link
        to={isInstructor ? '/courses/new' : '/courses'}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium"
        style={{ background: '#d97706', color: 'white' }}
      >
        {isInstructor ? <><Plus size={14} /> Create Course</> : 'Browse Courses'}
      </Link>
    </div>
  );
}
