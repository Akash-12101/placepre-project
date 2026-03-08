import { useState, useEffect } from 'react';
import { roadmapAPI } from '../services/api';
import { HiOutlineClock, HiOutlineAcademicCap, HiOutlineExternalLink, HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi';
import './RoadmapPage.css';

export default function RoadmapPage() {
  const [roadmaps, setRoadmaps] = useState([]);
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedPhase, setExpandedPhase] = useState(0);

  useEffect(() => {
    loadRoadmaps();
  }, []);

  const loadRoadmaps = async () => {
    try {
      const data = await roadmapAPI.getAll();
      setRoadmaps(data.roadmaps || []);
    } catch (err) {
      console.error('Roadmaps error:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectRoadmap = async (id) => {
    try {
      const data = await roadmapAPI.getById(id);
      setSelectedRoadmap(data.roadmap);
      setExpandedPhase(0);
    } catch (err) {
      console.error('Roadmap detail error:', err);
    }
  };

  const goBack = () => setSelectedRoadmap(null);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container"><div className="spinner"></div><p>Loading roadmaps...</p></div>
      </div>
    );
  }

  // Detail View
  if (selectedRoadmap) {
    return (
      <div className="page-container">
        <button className="btn btn-secondary btn-sm" onClick={goBack} style={{ marginBottom: '1.5rem' }}>
          ← Back to Roadmaps
        </button>

        <div className="roadmap-detail-header animate-fadeInUp">
          <span className="roadmap-detail-icon">{selectedRoadmap.icon}</span>
          <div>
            <h1>{selectedRoadmap.title}</h1>
            <p>{selectedRoadmap.description}</p>
            <div className="roadmap-meta-row">
              <span className="badge badge-emerald"><HiOutlineClock /> {selectedRoadmap.duration}</span>
              <span className="badge badge-sage"><HiOutlineAcademicCap /> {selectedRoadmap.difficulty}</span>
            </div>
          </div>
        </div>

        <div className="timeline">
          {selectedRoadmap.steps.map((step, i) => (
            <div
              key={i}
              className={`timeline-item animate-fadeInUp stagger-${Math.min(i + 1, 5)} ${expandedPhase === i ? 'expanded' : ''}`}
            >
              <div className="timeline-marker">
                <div className="timeline-dot">{i + 1}</div>
                {i < selectedRoadmap.steps.length - 1 && <div className="timeline-line"></div>}
              </div>

              <div className="timeline-content card" onClick={() => setExpandedPhase(expandedPhase === i ? -1 : i)}>
                <div className="timeline-header">
                  <div>
                    <h3>{step.phase}</h3>
                    <span className="timeline-duration"><HiOutlineClock /> {step.duration}</span>
                  </div>
                  <span className="expand-icon">
                    {expandedPhase === i ? <HiOutlineChevronUp /> : <HiOutlineChevronDown />}
                  </span>
                </div>

                <p className="timeline-desc">{step.description}</p>

                <div className="timeline-skills">
                  {step.skills.map((s, j) => (
                    <span key={j} className="badge badge-emerald">{s}</span>
                  ))}
                </div>

                {expandedPhase === i && step.resources && (
                  <div className="timeline-resources">
                    <h4>📚 Resources</h4>
                    {step.resources.map((r, j) => (
                      <a key={j} href={r.url} target="_blank" rel="noopener noreferrer" className="resource-link">
                        <span className="resource-type">{r.type}</span>
                        <span className="resource-title">{r.title}</span>
                        <HiOutlineExternalLink />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🗺️ Learning Roadmaps</h1>
        <p>Choose a career path and follow a structured learning plan</p>
      </div>

      <div className="roadmap-grid">
        {roadmaps.map((rm, i) => (
          <button
            key={rm.id}
            className={`roadmap-card card animate-fadeInUp stagger-${Math.min(i + 1, 5)}`}
            onClick={() => selectRoadmap(rm.id)}
          >
            <span className="roadmap-icon">{rm.icon}</span>
            <h3>{rm.title}</h3>
            <p>{rm.description}</p>
            <div className="roadmap-stats">
              <span><HiOutlineClock /> {rm.duration}</span>
              <span><HiOutlineAcademicCap /> {rm.totalPhases} phases</span>
              <span>🧩 {rm.totalSkills} skills</span>
            </div>
            <span className={`difficulty-badge ${rm.difficulty.toLowerCase()}`}>{rm.difficulty}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
