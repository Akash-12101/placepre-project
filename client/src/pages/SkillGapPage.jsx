import { useState, useEffect } from 'react';
import { skillGapAPI, resumeAPI } from '../services/api';
import { HiOutlineExclamationCircle, HiOutlineLightBulb, HiOutlineArrowUp, HiOutlineRefresh } from 'react-icons/hi';
import './SkillGapPage.css';

export default function SkillGapPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSkillGap();
  }, []);

  const loadSkillGap = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await skillGapAPI.getLatest();
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to load skill gap analysis');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Analyzing your skill gaps...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>💡 Skill Gap Analysis</h1>
          <p>Identify missing skills and get recommendations to boost your profile</p>
        </div>
        <div className="empty-state card">
          <div className="empty-icon">📄</div>
          <h3>No Resume Found</h3>
          <p>Upload your resume in the Placement Prediction page first to get skill gap analysis.</p>
          <a href="/predict" className="btn btn-primary" style={{ marginTop: '1rem' }}>Upload Resume</a>
        </div>
      </div>
    );
  }

  const skillGap = data?.skill_gap;
  const resumeSkills = data?.resume_skills;
  const missingSkills = skillGap?.missing_skills || [];
  const recommendedSkills = skillGap?.recommended_skills || [];
  const improvementAreas = skillGap?.improvement_areas || [];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>💡 Skill Gap Analysis</h1>
        <p>Compare your skills with industry requirements and find areas to improve</p>
      </div>

      {/* Current Skills Summary */}
      {resumeSkills && (
        <div className="current-skills card animate-fadeInUp">
          <div className="card-header">
            <div className="card-icon">✅</div>
            <h3 className="card-title">Your Current Skills</h3>
            <span className="badge badge-emerald">{Object.values(resumeSkills).flat().length} skills</span>
          </div>
          <div className="skill-tags-wrap">
            {Object.entries(resumeSkills).map(([cat, skills]) =>
              skills?.map((skill, i) => (
                <span key={`${cat}-${i}`} className="badge badge-emerald">{skill}</span>
              ))
            )}
          </div>
        </div>
      )}

      {/* Industry Match Score */}
      <div className="match-score-bar card animate-fadeInUp stagger-1">
        <div className="match-header">
          <h3>Industry Match Score</h3>
          <span className="match-value">{Math.round(skillGap?.industry_match_score || 0)}%</span>
        </div>
        <div className="progress-bar" style={{ height: '12px' }}>
          <div className="progress-fill" style={{ width: `${skillGap?.industry_match_score || 0}%` }}></div>
        </div>
      </div>

      {/* Missing Skills */}
      <div className="gap-section card animate-fadeInUp stagger-2">
        <div className="card-header">
          <div className="card-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
            <HiOutlineExclamationCircle />
          </div>
          <h3 className="card-title">Missing Skills</h3>
          <span className="badge badge-warning">{missingSkills.length} gaps</span>
        </div>
        <div className="gap-list">
          {missingSkills.map((item, i) => (
            <div key={i} className="gap-item">
              <div className="gap-item-header">
                <span className="gap-skill-name">{item.skill}</span>
                <span className={`badge ${item.importance === 'critical' ? 'badge-danger' : item.importance === 'high' ? 'badge-warning' : 'badge-sage'}`}>
                  {item.importance}
                </span>
              </div>
              <p className="gap-description">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Skills */}
      <div className="gap-section card animate-fadeInUp stagger-3">
        <div className="card-header">
          <div className="card-icon" style={{ background: 'linear-gradient(135deg, #34d399, #059669)' }}>
            <HiOutlineLightBulb />
          </div>
          <h3 className="card-title">Recommended Skills to Learn</h3>
        </div>
        <div className="gap-list">
          {recommendedSkills.map((item, i) => (
            <div key={i} className="gap-item recommended">
              <div className="gap-item-header">
                <span className="gap-skill-name">{item.skill}</span>
                <span className={`badge ${item.priority === 'high' ? 'badge-emerald' : 'badge-sage'}`}>
                  {item.priority} priority
                </span>
              </div>
              <p className="gap-description">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Improvement Areas */}
      <div className="gap-section card animate-fadeInUp stagger-4">
        <div className="card-header">
          <div className="card-icon" style={{ background: 'linear-gradient(135deg, var(--sage-400), var(--sage-600))' }}>
            <HiOutlineArrowUp />
          </div>
          <h3 className="card-title">Improvement Areas</h3>
        </div>
        <div className="improvement-grid">
          {improvementAreas.map((item, i) => (
            <div key={i} className="improvement-card">
              <h4>{item.area}</h4>
              <div className="level-indicator">
                <span className="level current">{item.current_level}</span>
                <span className="level-arrow">→</span>
                <span className="level target">{item.target_level}</span>
              </div>
              <p>{item.suggestion}</p>
            </div>
          ))}
        </div>
      </div>

      <button className="btn btn-secondary" onClick={loadSkillGap} style={{ marginTop: '1rem' }}>
        <HiOutlineRefresh /> Refresh Analysis
      </button>
    </div>
  );
}
