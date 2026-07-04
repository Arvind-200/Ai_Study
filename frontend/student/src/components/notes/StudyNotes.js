import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { notesAPI } from '../../services/api';
import { formatRelativeTime, truncateText, formatFileSize } from '../../utils/helpers';
import { FiFileText, FiSearch, FiTrash2, FiDownload, FiCopy, FiStar, FiUpload, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

const StudyNotes = () => {
  const [notes, setNotes] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [filter, setFilter] = useState('all');
  const [selectedNote, setSelectedNote] = useState(null);
  const [summary, setSummary] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadNotes();
  }, [sort, filter]);

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await notesAPI.getAll({ sort, filter, search });
      setNotes(data.notes || []);
      setTotal(data.total || 0);
    } catch (err) {
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [sort, filter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      loadNotes();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, loadNotes]);

  // Memoized filtered and sorted notes
  const displayNotes = useMemo(() => {
    return notes;
  }, [notes]);

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await notesAPI.delete(id);
      setNotes(prev => prev.filter(n => n._id !== id));
      setTotal(prev => prev - 1);
      if (selectedNote?._id === id) setSelectedNote(null);
      toast.success('Note deleted');
    } catch (err) {
      toast.error('Failed to delete note');
    }
  }, [selectedNote]);

  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name.replace(/\.[^/.]+$/, ''));

    try {
      const { data } = await notesAPI.create(formData);
      setNotes(prev => [data, ...prev]);
      setTotal(prev => prev + 1);
      toast.success('Note uploaded successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload file');
    }
    e.target.value = '';
  }, []);

  const generateSummary = useCallback(async (noteId) => {
    try {
      setSummarizing(true);
      const { data } = await notesAPI.generateSummary(noteId);
      setSummary(data.summary);
      toast.success('Summary generated');
    } catch (err) {
      toast.error('Failed to generate summary');
    } finally {
      setSummarizing(false);
    }
  }, []);

  const downloadSummary = useCallback(() => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'summary.txt';
    a.click();
    URL.revokeObjectURL(url);
  }, [summary]);

  const copySummary = useCallback(() => {
    navigator.clipboard.writeText(summary);
    toast.success('Copied to clipboard');
  }, [summary]);

  const viewNote = useCallback(async (noteId) => {
    try {
      const { data } = await notesAPI.get(noteId);
      setSelectedNote(data);
      setSummary(data.aiSummary || '');
    } catch (err) {
      toast.error('Failed to load note');
    }
  }, []);

  if (loading && notes.length === 0) {
    return (
      <div className="animate-fade-in">
        <div className="skeleton" style={{ height: 60, marginBottom: 16 }} />
        <div className="stats-grid">
          {[1,2,3].map(i => <div key={i} className="card"><div className="skeleton" style={{ height: 100 }} /></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Search and Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <FiSearch size={14} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
            <input
              type="text" className="form-input" style={{ paddingLeft: 32 }}
              placeholder="Search notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select className="form-select" style={{ width: 'auto' }} value={sort} onChange={e => setSort(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">By Title</option>
            <option value="favorites">Favorites</option>
          </select>

          <select className="form-select" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="manual">Manual</option>
            <option value="pdf">PDF</option>
            <option value="docx">DOCX</option>
            <option value="txt">TXT</option>
          </select>

          <input
            type="file" ref={fileInputRef} style={{ display: 'none' }}
            accept=".pdf,.docx,.txt" onChange={handleFileUpload}
          />
          <button className="btn btn-primary" onClick={() => fileInputRef.current.click()}>
            <FiUpload size={16} /> Upload Note
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Notes List */}
        <div>
          <div className="section-header">
            <h2 className="section-title">My Notes ({total})</h2>
          </div>

          {notes.length === 0 ? (
            <div className="card empty-state">
              <div className="empty-state-icon">📝</div>
              <h3>No notes yet</h3>
              <p>Upload a file or create a note to get started</p>
            </div>
          ) : (
            <div style={{ maxHeight: 'calc(100vh - 300px)', overflowY: 'auto' }}>
              {displayNotes.map(note => (
                <div
                  key={note._id}
                  className="card"
                  style={{
                    marginBottom: 8, padding: 16, cursor: 'pointer',
                    borderColor: selectedNote?._id === note._id ? 'var(--accent)' : 'var(--border-color)'
                  }}
                  onClick={() => viewNote(note._id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <FiFileText size={14} style={{ color: 'var(--accent)' }} />
                        <h4 style={{ fontSize: 14, fontWeight: 600 }}>{truncateText(note.title, 40)}</h4>
                        {note.isFavorite && <FiStar size={12} style={{ color: 'var(--warning)' }} />}
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {formatRelativeTime(note.createdAt)}
                        {note.fileType && ` · ${note.fileType.toUpperCase()} (${formatFileSize(note.fileSize)})`}
                        {note.aiSummary && ' · AI Summary ✓'}
                      </p>
                      {note.tags?.length > 0 && (
                        <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                          {note.tags.map(tag => (
                            <span key={tag} className="tag" style={{ fontSize: 10, padding: '2px 8px' }}>{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-icon btn-ghost" style={{ padding: 6, color: 'var(--danger)' }}
                        onClick={e => { e.stopPropagation(); handleDelete(note._id); }}>
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Note Detail / AI Summary */}
        <div>
          {selectedNote ? (
            <div className="card">
              <div className="section-header">
                <h2 className="section-title">{selectedNote.title}</h2>
              </div>

              <div style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 20, maxHeight: 300, overflowY: 'auto' }}>
                {selectedNote.content || <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No content</p>}
              </div>

              {selectedNote.fileUrl && (
                <div style={{ marginBottom: 16 }}>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                    Attached file: {selectedNote.fileOriginalName} ({formatFileSize(selectedNote.fileSize)})
                  </p>
                </div>
              )}

              {/* AI Summary Section */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
                <div className="section-header">
                  <h3 style={{ fontSize: 16, fontWeight: 600 }}>AI Summary</h3>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {summary && (
                      <>
                        <button className="btn btn-ghost btn-sm" onClick={copySummary}><FiCopy size={14} /></button>
                        <button className="btn btn-ghost btn-sm" onClick={downloadSummary}><FiDownload size={14} /></button>
                      </>
                    )}
                    {!selectedNote.aiSummary && (
                      <button className="btn btn-primary btn-sm" onClick={() => generateSummary(selectedNote._id)} disabled={summarizing}>
                        {summarizing ? 'Generating...' : 'Generate Summary'}
                      </button>
                    )}
                  </div>
                </div>
                {summary ? (
                  <div style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    {summary}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Click "Generate Summary" to create an AI-powered summary of this note.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="card empty-state" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div className="empty-state-icon">📄</div>
              <h3>Select a note</h3>
              <p>Click on a note to view its content and AI summary</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudyNotes;
