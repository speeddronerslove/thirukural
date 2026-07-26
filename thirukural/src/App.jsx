import React, { useState } from 'react';
import './App.css';

export default function App() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError('');
    setData(null);

    try {
      const response = await fetch(
        'https://thirukural-60077891907.development.catalystserverless.in/server/query-kural/execute',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ question: question.trim() }),
        }
      );

      if (!response.ok) {
        throw new Error('Network error');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError('Something went wrong, try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Thirukural AI Assistant</h1>
        <p className="app__subtitle">Ask anything to explore relevant Thirukural verses</p>
      </header>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="app__form">
        <input
          type="text"
          placeholder="Ask a question (e.g., What is friendship?)"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={loading}
          className="app__input"
        />
        <button type="submit" disabled={loading || !question.trim()} className="app__button">
          {loading ? 'Asking...' : 'Ask'}
        </button>
      </form>

      {/* Error Message */}
      {error && <div className="app__error">{error}</div>}

      {/* Loading Indicator */}
      {loading && <div className="app__loading">Searching Thirukural wisdom...</div>}

      {/* Results Display */}
      {data && (
        <div className="app__results">
          {/* Answer Section */}
          {data.answer && (
            <div className="app__answer-card">
              <h2 className="app__section-header">Answer</h2>
              <p className="app__answer-text">{data.answer}</p>
            </div>
          )}

          {/* Kurals List Section */}
          {data.kurals && data.kurals.length > 0 && (
            <div>
              <h2 className="app__section-header">Relevant Kurals</h2>
              <div className="app__kural-list">
                {data.kurals.map((kural, index) => (
                  <div key={kural.id || index} className="app__kural-card">
                    <p className="app__tamil-verse">
                      {kural.line1}
                      <br />
                      {kural.line2}
                    </p>
                    {kural.meaning_en && (
                      <p className="app__english-meaning">{kural.meaning_en}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
