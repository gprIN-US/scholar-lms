import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { coursesAPI } from '../api/client';
import { ArrowLeft, BookOpen } from 'lucide-react';

export default function CreateCoursePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState({ title: '', description: '', is_published: true });
  const [error, setError] = useState('');

  const createMutation = useMutation({
    mutationFn: (data) => coursesAPI.create(data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['instructorCourses'] });
      navigate(`/courses/${res.data.id}`);
    },
    onError: (err) => {
      const errors = err.response?.data;
      if (errors) {
        const msg = Object.entries(errors).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join(', ');
        setError(msg);
      } else {
        setError('Failed to create course. Please try again.');
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Course title is required.');
      return;
    }
    if (!form.description.trim()) {
      setError('Course description is required.');
      return;
    }
    setError('');
    createMutation.mutate(form);
  };

  return (
    <div className="p-8 max-w-2xl animate-fade-in">
      <button
        onClick={() => navigate('/courses')}
        className="flex items-center gap-1.5 text-sm mb-6 transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        <ArrowLeft size={15} />
        Back to courses
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: '#d9770615' }}
        >
          <BookOpen size={20} style={{ color: '#d97706' }} />
        </div>
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>
            Create New Course
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Fill in the details to publish your course.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div
          className="p-6 rounded-2xl border space-y-5"
          style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}
        >
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Course Title <span style={{ color: '#e11d48' }}>*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Python for Beginners"
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              onFocus={(e) => e.target.style.borderColor = '#d97706'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Description <span style={{ color: '#e11d48' }}>*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What will students learn? Who is this course for?"
              rows={4}
              className="w-full px-4 py-3 rounded-lg text-sm outline-none resize-none"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              onFocus={(e) => e.target.style.borderColor = '#d97706'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
              Visibility
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: true, label: 'Published', desc: 'Visible to all students', badge: '#dcfce7', badgeText: '#15803d' },
                { value: false, label: 'Draft', desc: 'Only visible to you', badge: '#f3f4f6', badgeText: '#6b7280' },
              ].map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => setForm({ ...form, is_published: opt.value })}
                  className="p-3 rounded-xl text-left border-2 transition-all"
                  style={{
                    borderColor: form.is_published === opt.value ? '#d97706' : 'var(--border)',
                    background: form.is_published === opt.value ? '#fffbeb' : 'var(--bg-secondary)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded font-medium"
                      style={{ background: opt.badge, color: opt.badgeText }}
                    >
                      {opt.label}
                    </span>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-4">
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="px-4 py-2 rounded-lg text-sm"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="px-5 py-2 rounded-lg text-sm font-medium"
            style={{
              background: createMutation.isPending ? '#e8e6df' : '#d97706',
              color: createMutation.isPending ? 'var(--text-muted)' : 'white',
            }}
          >
            {createMutation.isPending ? 'Creating...' : 'Create Course'}
          </button>
        </div>
      </form>
    </div>
  );
}
