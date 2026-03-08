import { useState } from 'react';
import { assessmentAPI } from '../services/api';
import { HiOutlinePlay, HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineClock } from 'react-icons/hi';
import './AssessmentPage.css';

export default function AssessmentPage() {
  const [phase, setPhase] = useState('start'); // start, quiz, results
  const [assessment, setAssessment] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const skillAreas = [
    { id: 'general', label: 'General Assessment', icon: '🎯', desc: '综合 skills assessment' },
    { id: 'javascript', label: 'JavaScript', icon: '⚡', desc: 'Test your JavaScript knowledge' },
    { id: 'python', label: 'Python', icon: '🐍', desc: 'Python programming skills' },
    { id: 'web', label: 'Web Development', icon: '🌐', desc: 'HTML, CSS, and web concepts' },
    { id: 'sql', label: 'Database & SQL', icon: '🗄️', desc: 'Database management and SQL' },
    { id: 'dsa', label: 'Data Structures', icon: '🧩', desc: 'DSA and problem solving' },
  ];

  const startAssessment = async (area) => {
    setLoading(true);
    setError('');
    try {
      const data = await assessmentAPI.generate(area, 10);
      setAssessment(data.assessment);
      setCurrentQ(0);
      setAnswers({});
      setPhase('quiz');
    } catch (err) {
      setError(err.message || 'Failed to generate assessment');
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const nextQuestion = () => {
    if (currentQ < assessment.questions.length - 1) {
      setCurrentQ(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQ > 0) setCurrentQ(prev => prev - 1);
  };

  const submitAssessment = async () => {
    setLoading(true);
    try {
      const data = await assessmentAPI.submit(assessment.id, answers);
      setResults(data);
      setPhase('results');
    } catch (err) {
      setError(err.message || 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  const resetAssessment = () => {
    setPhase('start');
    setAssessment(null);
    setResults(null);
    setAnswers({});
    setCurrentQ(0);
    setError('');
  };

  // Start Phase
  if (phase === 'start') {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>📝 Skill Assessment</h1>
          <p>Take adaptive quizzes to test your knowledge and track improvement</p>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="assessment-grid">
          {skillAreas.map((area, i) => (
            <button
              key={area.id}
              className={`assessment-card card animate-fadeInUp stagger-${i + 1}`}
              onClick={() => startAssessment(area.id)}
              disabled={loading}
            >
              <span className="assessment-emoji">{area.icon}</span>
              <h3>{area.label}</h3>
              <p>{area.desc}</p>
              <div className="start-badge">
                <HiOutlinePlay /> Start
              </div>
            </button>
          ))}
        </div>

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Generating questions based on your skill profile...</p>
          </div>
        )}
      </div>
    );
  }

  // Quiz Phase
  if (phase === 'quiz' && assessment) {
    const question = assessment.questions[currentQ];
    const totalQ = assessment.questions.length;
    const progress = ((currentQ + 1) / totalQ) * 100;
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="page-container">
        <div className="quiz-header animate-fadeIn">
          <div className="quiz-info">
            <h2>{assessment.title}</h2>
            <div className="quiz-meta">
              <span><HiOutlineClock /> Question {currentQ + 1} of {totalQ}</span>
              <span className="badge badge-emerald">{answeredCount}/{totalQ} answered</span>
            </div>
          </div>
          <div className="progress-bar" style={{ height: '6px' }}>
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="question-card card animate-fadeInUp" key={currentQ}>
          {question.difficulty && (
            <span className={`badge ${question.difficulty === 'hard' ? 'badge-danger' : question.difficulty === 'medium' ? 'badge-warning' : 'badge-emerald'}`}>
              {question.difficulty}
            </span>
          )}
          <h3 className="question-text">{question.question}</h3>

          <div className="options-list">
            {question.options.map((opt, i) => {
              const letter = opt.charAt(0);
              const isSelected = answers[question.id] === letter;
              return (
                <button
                  key={i}
                  className={`option-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => selectAnswer(question.id, letter)}
                >
                  <span className="option-letter">{letter}</span>
                  <span className="option-text">{opt.substring(3)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="quiz-nav">
          <button className="btn btn-secondary" onClick={prevQuestion} disabled={currentQ === 0}>
            ← Previous
          </button>

          {currentQ < totalQ - 1 ? (
            <button className="btn btn-primary" onClick={nextQuestion}>
              Next →
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={submitAssessment}
              disabled={loading || answeredCount < totalQ}
            >
              {loading ? 'Submitting...' : `Submit (${answeredCount}/${totalQ})`}
            </button>
          )}
        </div>

        <div className="question-dots">
          {assessment.questions.map((q, i) => (
            <button
              key={i}
              className={`q-dot ${i === currentQ ? 'current' : ''} ${answers[q.id] ? 'answered' : ''}`}
              onClick={() => setCurrentQ(i)}
            />
          ))}
        </div>
      </div>
    );
  }

  // Results Phase
  if (phase === 'results' && results) {
    return (
      <div className="page-container">
        <div className="results-banner animate-scaleIn">
          <div className="results-score-circle" style={{
            background: results.percentage >= 70 ? 'var(--gradient-emerald)' : results.percentage >= 40 ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, #ef4444, #dc2626)'
          }}>
            <span className="results-pct">{results.percentage}%</span>
          </div>
          <h2>{results.percentage >= 70 ? '🎉 Excellent!' : results.percentage >= 40 ? '👍 Good Effort!' : '💪 Keep Practicing!'}</h2>
          <p>{results.correct_answers} out of {results.total_questions} correct</p>
        </div>

        <div className="results-detail-list">
          {results.results.map((r, i) => (
            <div key={i} className={`result-item card animate-fadeInUp stagger-${Math.min(i + 1, 5)}`}>
              <div className="result-status">
                {r.is_correct ? (
                  <HiOutlineCheckCircle className="result-correct" />
                ) : (
                  <HiOutlineXCircle className="result-wrong" />
                )}
              </div>
              <div className="result-content">
                <p className="result-question">{r.question}</p>
                <div className="result-answers">
                  <span className={`result-answer ${r.is_correct ? 'correct' : 'wrong'}`}>
                    Your answer: {r.user_answer}
                  </span>
                  {!r.is_correct && (
                    <span className="result-answer correct">
                      Correct: {r.correct_answer}
                    </span>
                  )}
                </div>
                {r.explanation && (
                  <p className="result-explanation">{r.explanation}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button className="btn btn-primary" onClick={resetAssessment}>Take Another Assessment</button>
        </div>
      </div>
    );
  }

  return null;
}
