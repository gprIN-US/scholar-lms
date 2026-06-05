import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { chaptersAPI, coursesAPI } from '../api/client';
import { ArrowLeft, Lock, Unlock, Clock } from 'lucide-react';

export default function ChapterReadPage() {
  const { courseId, chapterId } = useParams();
  const navigate = useNavigate();

  const { data: chapter, isLoading } = useQuery({
    queryKey: ['chapter', courseId, chapterId],
    queryFn: async () => {
      const res = await chaptersAPI.get(courseId, chapterId);
      return res.data;
    },
  });

  const { data: course } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const res = await coursesAPI.get(courseId);
      return res.data;
    },
  });

  const { data: chapters = [] } = useQuery({
    queryKey: ['chapters', courseId],
    queryFn: async () => {
      const res = await chaptersAPI.list(courseId);
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="p-8 text-center">
        <Lock size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
        <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>Chapter not accessible</p>
        <Link to={`/courses/${courseId}`} className="inline-block mt-4 text-sm" style={{ color: '#d97706' }}>Go back to course</Link>
      </div>
    );
  }

  const publicChapters = chapters.filter(c => c.visibility === 'public');
  const currentIndex = publicChapters.findIndex(c => c.id === parseInt(chapterId));
  const prevChapter = currentIndex > 0 ? publicChapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < publicChapters.length - 1 ? publicChapters[currentIndex + 1] : null;

  function renderChildren(children) {
    if (!children) return null;
    return children.map((c, i) => {
      if (c.bold) return <strong key={i}>{c.text}</strong>;
      if (c.italic) return <em key={i}>{c.text}</em>;
      if (c.underline) return <u key={i}>{c.text}</u>;
      if (c.code) return <code key={i} style={{ background: 'var(--bg-secondary)', padding: '0.1rem 0.4rem', borderRadius: '4px', fontFamily: 'monospace', fontSize: '0.875em', color: '#b45309' }}>{c.text}</code>;
      return <span key={i}>{c.text}</span>;
    });
  }

  function renderContent(blocks) {
    if (!blocks || blocks.length === 0) return <p style={{ color: 'var(--text-muted)' }}>No content yet.</p>;
    return blocks.map((block, i) => {
      switch (block.type) {
        case 'h1': return <h1 key={i} style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', fontWeight: 700, margin: '1.5rem 0 0.75rem', color: 'var(--text-primary)', lineHeight: 1.3 }}>{renderChildren(block.children)}</h1>;
        case 'h2': return <h2 key={i} style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', fontWeight: 600, margin: '1.25rem 0 0.5rem', color: 'var(--text-primary)' }}>{renderChildren(block.children)}</h2>;
        case 'h3': return <h3 key={i} style={{ fontSize: '1.2rem', fontWeight: 600, margin: '1rem 0 0.5rem', color: 'var(--text-primary)' }}>{renderChildren(block.children)}</h3>;
        case 'blockquote': return (
          <blockquote key={i} style={{ borderLeft: '3px solid #d97706', margin: '1rem 0', color: 'var(--text-secondary)', fontStyle: 'italic', background: 'var(--bg-secondary)', borderRadius: '0 8px 8px 0', padding: '0.75rem 1rem' }}>
            {renderChildren(block.children)}
          </blockquote>
        );
        case 'ul': return (
          <ul key={i} style={{ listStyle: 'disc', paddingLeft: '1.5rem', margin: '0.75rem 0' }}>
            {block.children?.map((li, j) => (
              <li key={j} style={{ margin: '0.3rem 0', color: 'var(--text-primary)' }}>
                {renderChildren(li.children || [{ text: li.text || '' }])}
              </li>
            ))}
          </ul>
        );
        case 'ol': return (
          <ol key={i} style={{ listStyle: 'decimal', paddingLeft: '1.5rem', margin: '0.75rem 0' }}>
            {block.children?.map((li, j) => (
              <li key={j} style={{ margin: '0.3rem 0', color: 'var(--text-primary)' }}>
                {renderChildren(li.children || [{ text: li.text || '' }])}
              </li>
            ))}
          </ol>
        );
        default: return (
          <p key={i} style={{ margin: '0.6rem 0', color: 'var(--text-primary)', lineHeight: 1.75 }}>
            {renderChildren(block.children)}
          </p>
        );
      }
    });
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <div className="max-w-5xl mx-auto flex gap-6 p-6">
        <aside className="hidden xl:block w-56 flex-shrink-0" style={{ position: 'sticky', top: '1.5rem', height: 'fit-content' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Course Content</p>
          <div className="space-y-1">
            {chapters.map((ch) => (
              ch.visibility === 'public' ? (
                <Link key={ch.id} to={`/courses/${courseId}/chapters/${ch.id}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                  style={{ background: ch.id === parseInt(chapterId) ? '#d9770615' : 'transparent', color: ch.id === parseInt(chapterId) ? '#d97706' : 'var(--text-secondary)', fontWeight: ch.id === parseInt(chapterId) ? 600 : 400 }}>
                  <Unlock size={11} style={{ color: '#16a34a', flexShrink: 0 }} />
                  <span className="truncate">{ch.title}</span>
                </Link>
              ) : (
                <div key={ch.id} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm" style={{ color: 'var(--text-muted)' }}>
                  <Lock size={11} style={{ flexShrink: 0 }} />
                  <span className="truncate">{ch.title}</span>
                </div>
              )
            ))}
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
            <button onClick={() => navigate(`/courses/${courseId}`)}
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#d97706'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}>
              {course?.title || 'Course'}
            </button>
            <span>/</span>
            <span style={{ color: 'var(--text-secondary)' }}>{chapter.title}</span>
          </div>

          <article className="rounded-2xl border p-8 mb-4" style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
            <div className="flex items-center gap-2 mb-6">
              <span className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1" style={{ background: '#dcfce7', color: '#15803d' }}>
                <Unlock size={10} /> Public
              </span>
              <span className="text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                <Clock size={10} /> Updated {new Date(chapter.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <div style={{ fontSize: '1rem', lineHeight: 1.75 }}>
              {renderContent(chapter.content)}
            </div>
          </article>

          <div className="flex items-center justify-between gap-4">
            {prevChapter ? (
              <Link to={`/courses/${courseId}/chapters/${prevChapter.id}`}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border text-sm flex-1 max-w-xs"
                style={{ background: 'white', borderColor: 'var(--border)' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d97706'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                <ArrowLeft size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <div className="min-w-0">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Previous</p>
                  <p className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>{prevChapter.title}</p>
                </div>
              </Link>
            ) : <div />}
            {nextChapter ? (
              <Link to={`/courses/${courseId}/chapters/${nextChapter.id}`}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border text-sm flex-1 max-w-xs ml-auto"
                style={{ background: 'white', borderColor: 'var(--border)' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d97706'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div className="min-w-0 flex-1">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Next</p>
                  <p className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>{nextChapter.title}</p>
                </div>
                <ArrowLeft size={14} style={{ color: 'var(--text-muted)', flexShrink: 0, transform: 'rotate(180deg)' }} />
              </Link>
            ) : (
              <Link to={`/courses/${courseId}`}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ml-auto"
                style={{ background: '#d97706', color: 'white' }}>
                Back to course
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
