import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { flashcardsAPI } from '../../services/api';
import { FiPlay, FiRefreshCw, FiTrash2, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Flashcards = () => {
  const { setId } = useParams();
  const [sets, setSets] = useState([]);
  const [currentSet, setCurrentSet] = useState(null);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [topic, setTopic] = useState('');
  const [numCards, setNumCards] = useState(10);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadSets();
  }, []);

  useEffect(() => {
    if (setId) loadSet(setId);
  }, [setId]);

  const loadSets = useCallback(async () => {
    try {
      const { data } = await flashcardsAPI.getAll();
      setSets(data);
    } catch (err) {
      toast.error('Failed to load flashcard sets');
    }
  }, []);

  const loadSet = useCallback(async (id) => {
    try {
      const { data } = await flashcardsAPI.get(id);
      setCurrentSet(data);
      setCurrentCard(0);
      setIsFlipped(false);
    } catch (err) {
      toast.error('Failed to load flashcard set');
    }
  }, []);

  const generateSet = useCallback(async () => {
    if (!topic.trim()) return toast.error('Please enter a topic');
    try {
      setGenerating(true);
      const { data } = await flashcardsAPI.generate({ topic, numCards });
      setCurrentSet(data);
      setSets(prev => [data, ...prev]);
      setCurrentCard(0);
      setIsFlipped(false);
      toast.success('Flashcards generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate flashcards');
    } finally {
      setGenerating(false);
    }
  }, [topic, numCards]);

  const deleteSet = useCallback(async (id) => {
    if (!window.confirm('Delete this flashcard set?')) return;
    try {
      await flashcardsAPI.delete(id);
      setSets(prev => prev.filter(s => s._id !== id));
      if (currentSet?._id === id) setCurrentSet(null);
      toast.success('Flashcard set deleted');
    } catch (err) {
      toast.error('Failed to delete');
    }
  }, [currentSet]);

  const flipCard = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  const nextCard = useCallback(() => {
    if (currentSet && currentCard < currentSet.cards.length - 1) {
      setCurrentCard(prev => prev + 1);
      setIsFlipped(false);
    }
  }, [currentSet, currentCard]);

  const prevCard = useCallback(() => {
    if (currentCard > 0) {
      setCurrentCard(prev => prev - 1);
      setIsFlipped(false);
    }
  }, [currentCard]);

  const shuffleCards = useCallback(() => {
    if (!currentSet) return;
    const shuffled = [...currentSet.cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setCurrentSet(prev => ({ ...prev, cards: shuffled }));
    setCurrentCard(0);
    setIsFlipped(false);
    toast.success('Cards shuffled');
  }, [currentSet]);

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <h2 className="section-title">Flashcards</h2>
      </div>

      {!currentSet && (
        <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🃏</div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Generate Flashcards</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>AI creates question-answer pairs for any topic</p>
          </div>
          <div className="form-group">
            <label className="form-label">Topic</label>
            <input type="text" className="form-input" placeholder="e.g., React Hooks"
              value={topic} onChange={e => setTopic(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Number of Cards (5-30)</label>
            <input type="number" className="form-input" min={5} max={30}
              value={numCards} onChange={e => setNumCards(Number(e.target.value))} />
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }}
            onClick={generateSet} disabled={generating || !topic.trim()}>
            {generating ? 'Generating...' : <><FiPlay size={16} /> Generate Flashcards</>}
          </button>
        </div>
      )}

      {currentSet && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
          <div>
            <div className="card" style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ textAlign: 'left' }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600 }}>{currentSet.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Card {currentCard + 1} of {currentSet.cards.length}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={shuffleCards}>
                    <FiRefreshCw size={14} /> Shuffle
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteSet(currentSet._id)}>
                    <FiTrash2 size={14} />
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setCurrentSet(null)}>
                    New Set
                  </button>
                </div>
              </div>

              {/* Study Progress */}
              <div className="progress-bar" style={{ marginTop: 12 }}>
                <div className="progress-fill" style={{ width: `${((currentCard + 1) / currentSet.cards.length) * 100}%` }} />
              </div>
            </div>

            {/* Flashcard */}
            <div
              className={`flashcard-container ${isFlipped ? 'flipped' : ''}`}
              onClick={flipCard}
              style={{ margin: '0 auto' }}
            >
              <div className="flashcard-inner">
                <div className="flashcard-front">
                  <div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Question</p>
                    <p style={{ fontSize: 18, lineHeight: 1.5 }}>{currentSet.cards[currentCard]?.front}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 20 }}>Click to flip</p>
                  </div>
                </div>
                <div className="flashcard-back">
                  <div>
                    <p style={{ fontSize: 12, marginBottom: 8, opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1 }}>Answer</p>
                    <p style={{ fontSize: 18, lineHeight: 1.5 }}>{currentSet.cards[currentCard]?.back}</p>
                    <p style={{ fontSize: 12, marginTop: 20, opacity: 0.8 }}>Click to flip back</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={prevCard} disabled={currentCard === 0}>
                <FiChevronLeft size={18} /> Previous
              </button>
              <button className="btn btn-primary" onClick={flipCard}>
                <FiRefreshCw size={16} /> Flip
              </button>
              <button className="btn btn-secondary" onClick={nextCard}
                disabled={currentCard >= currentSet.cards.length - 1}>
                Next <FiChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Sets List */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>My Sets</h3>
            {sets.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 20 }}>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No flashcard sets</p>
              </div>
            ) : (
              sets.map(s => (
                <div key={s._id} className="card" style={{
                  marginBottom: 8, padding: 12, cursor: 'pointer',
                  borderColor: currentSet?._id === s._id ? 'var(--accent)' : 'var(--border-color)'
                }} onClick={() => loadSet(s._id)}>
                  <h4 style={{ fontSize: 13, fontWeight: 600 }}>{s.title}</h4>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.cards?.length || 0} cards</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Flashcards;
