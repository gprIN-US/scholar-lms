import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chaptersAPI } from '../api/client';
import PlateEditor from '../components/editor/PlateEditor';
import { Save, ArrowLeft, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

export default function ChapterEditorPage() {
  const { courseId, chapterId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isNew = !chapterId;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState([{ type: 'p', children: [{ text: '' }] }]);
  const [visibility, setVisibility] = useState('public');
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  const { data: chapter, isLoading } = useQuery({
    queryKey: ['chapter', courseId, chapterId],
    queryFn: async () => {
      const res = await chaptersAPI.get(courseId, chapterId);
      return res.data;
    },
    enabled: !isNew && !!chapterId,
  });

  useEffect(() => {
    if (chapter) {
      setTitle(chapter.title);
      setContent(chapter.content?.length ? chapter.content : [{ type: 'p', children: [{ text: '' }] }]);
      setVisibility(chapter.visibility);
    }
  }, [chapter]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isNew) return chaptersAPI.create(courseId, data);
      return chaptersAPI.update(courseId, chapterId, data);
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['chapters', courseId] });
      qc.invalidateQueries({ queryKey: ['course', courseId] });
      setSaved(true);
      setSaveError('');
      setTimeout(() => setSaved(false), 2500);
      if (isNew) navigate(`/courses/${courseId}/chapters/${res.data.id}/edit`, { replace: true });
    },
    onError: (err) => {
      const detail = err.response?.data;
      if (detail && typeof detail === 'object') {
        const msg = Object.entries(detail).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join('. ');
        setSaveError(msg);
      } else {
        setSaveError('Failed to save. Please try again.');
      }
    },
  });

  const handleSave = () => {
    if (!title.trim()) { setSaveError('Please enter a chapter title.'); return; }
    setSaveError('');
    saveMutation.mutate({ title: title.trim(), content, visibility });
  };

  if (!isNew && isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <Loader2 size={18} className="animate-spin" /> Loading chapter...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 border-b" style={{ background: 'white', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/courses/${courseId}`)} className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
            <ArrowLeft size={15} /> Back to course
          </button>
          <span style={{ color: 'var(--border)' }}>|</span>
          <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{isNew ? 'New Chapter' : 'Edit Chapter'}</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setVisibility(v => v === 'public' ? 'private' : 'public')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm"
            style={{ background: visibility === 'public' ? '#dcfce7' : '#f3f4f6', color: visibility === 'public' ? '#15803d' : '#6b7280', border: '1px solid', borderColor: visibility === 'public' ? '#86efac' : '#e5e7eb' }}>
            {visibility === 'public' ? <Eye size={14} /> : <EyeOff size={14} />}
            {visibility === 'public' ? 'Public' : 'Private'}
          </button>
          <button onClick={handleSave} disabled={saveMutation.isPending}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium"
            style={{ background: saved ? '#dcfce7' : saveMutation.isPending ? '#e8e6df' : '#d97706', color: saved ? '#15803d' : saveMutation.isPending ? 'var(--text-muted)' : 'white', cursor: saveMutation.isPending ? 'not-allowed' : 'pointer' }}>
            {saveMutation.isPending ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : saved ? '✓ Saved!' : <><Save size={14} /> Save Chapter</>}
          </button>
        </div>
      </div>
      {saveError && (
        <div className="flex items-center gap-2 px-6 py-3 text-sm" style={{ background: '#fff1f2', color: '#e11d48', borderBottom: '1px solid #fecdd3' }}>
          <AlertCircle size={14} /> {saveError}
        </div>
      )}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <input type="text" value={title} onChange={(e) => { setTitle(e.target.value); setSaveError(''); }}
          placeholder="Chapter title..." className="w-full text-3xl font-bold mb-6 outline-none bg-transparent border-none"
          style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }} />
        <PlateEditor key={chapterId || 'new-chapter'} value={content} onChange={setContent}
          placeholder="Start writing your chapter content here..." />
        <div className="mt-4 p-4 rounded-xl text-sm" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Tip: </span>
          Toggle the visibility button to control whether students can see this chapter.
          <span style={{ color: '#d97706' }}> Public</span> = visible to enrolled students.
          <span style={{ color: '#6b7280' }}> Private</span> = hidden from students.
        </div>
      </div>
    </div>
  );
}
