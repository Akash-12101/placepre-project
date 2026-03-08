import { useState, useRef } from 'react';
import { resumeAPI } from '../services/api';
import ScoreGauge from '../components/ScoreGauge';
import { HiOutlineCloudUpload, HiOutlineDocumentText, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi';
import './PredictionPage.css';

export default function PredictionPage() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      setFile(e.dataTransfer.files[0]);
      setError('');
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const data = await resumeAPI.upload(file);
      setResult(data.resume);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🎯 Placement Prediction Engine</h1>
        <p>Upload your resume to get an AI-powered placement readiness score</p>
      </div>

      {!result ? (
        <div className="upload-section animate-fadeInUp">
          <div
            className={`upload-zone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            {file ? (
              <div className="file-preview">
                <div className="file-icon">
                  <HiOutlineDocumentText />
                </div>
                <div className="file-info">
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
                <button className="remove-file" onClick={(e) => { e.stopPropagation(); resetUpload(); }}>
                  <HiOutlineXCircle />
                </button>
              </div>
            ) : (
              <div className="upload-prompt">
                <div className="upload-icon-wrapper">
                  <HiOutlineCloudUpload />
                </div>
                <h3>Drop your resume here</h3>
                <p>or click to browse • Supports PDF, PNG, JPG</p>
              </div>
            )}
          </div>

          {error && <div className="form-error" style={{ marginTop: '1rem' }}>{error}</div>}

          <button
            className="btn btn-primary btn-lg upload-btn"
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? (
              <>
                <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></span>
                Analyzing Resume...
              </>
            ) : (
              <>
                <HiOutlineCloudUpload /> Analyze Resume
              </>
            )}
          </button>

          <div className="upload-steps">
            <div className="step">
              <div className="step-num">1</div>
              <span>Upload Resume</span>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <div className="step-num">2</div>
              <span>AI Analysis</span>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <div className="step-num">3</div>
              <span>Get Score</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="results-section animate-fadeIn">
          <div className="results-top">
            <div className="score-card card">
              <h3>Placement Readiness</h3>
              <ScoreGauge score={result.placement_score} label="Score" />
              <p className="score-level">
                Level: <strong>{result.experience_level === 'senior' ? 'Senior' : result.experience_level === 'mid' ? 'Mid-Level' : 'Entry Level'}</strong>
              </p>
            </div>

            {result.score_breakdown && (
              <div className="breakdown-card card">
                <h3>Score Breakdown</h3>
                <div className="breakdown-list">
                  {Object.entries(result.score_breakdown).map(([key, val]) => (
                    <div key={key} className="breakdown-item">
                      <div className="breakdown-header">
                        <span className="breakdown-label">{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                        <span className="breakdown-val">{Math.round(val)}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${val}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {result.parsed_skills && (
            <div className="skills-section card animate-fadeInUp stagger-2">
              <h3>Detected Skills</h3>
              <div className="skills-grid">
                {Object.entries(result.parsed_skills).map(([category, skills]) => (
                  skills && skills.length > 0 && (
                    <div key={category} className="skill-category">
                      <h4>{category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h4>
                      <div className="skill-tags">
                        {skills.map((skill, i) => (
                          <span key={i} className="badge badge-emerald">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {result.strengths && result.strengths.length > 0 && (
            <div className="strengths-section card animate-fadeInUp stagger-3">
              <h3>Key Strengths</h3>
              <div className="strengths-list">
                {result.strengths.map((s, i) => (
                  <div key={i} className="strength-item">
                    <HiOutlineCheckCircle className="strength-icon" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button className="btn btn-secondary" onClick={resetUpload} style={{ marginTop: '1.5rem' }}>
            Upload Another Resume
          </button>
        </div>
      )}
    </div>
  );
}
