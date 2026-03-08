import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ScoreGauge from '../components/ScoreGauge';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { HiOutlineDocumentText, HiOutlineLightBulb, HiOutlineClipboardCheck, HiOutlineTrendingUp, HiOutlineAcademicCap } from 'react-icons/hi';
import './DashboardPage.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#9cb3a3', font: { family: 'Inter', size: 12 } } },
    tooltip: {
      backgroundColor: 'rgba(22, 32, 25, 0.95)',
      borderColor: 'rgba(16, 185, 129, 0.3)',
      borderWidth: 1,
      titleColor: '#e8f0eb',
      bodyColor: '#9cb3a3',
      cornerRadius: 8,
      padding: 12
    }
  },
  scales: {
    x: { ticks: { color: '#6b8a76' }, grid: { color: 'rgba(90, 125, 90, 0.1)' } },
    y: { ticks: { color: '#6b8a76' }, grid: { color: 'rgba(90, 125, 90, 0.1)' } }
  }
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const result = await dashboardAPI.getData();
      setData(result);
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container"><div className="spinner"></div><p>Loading your dashboard...</p></div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const assessments = data?.assessments || [];
  const progressHistory = data?.progress_history || [];

  // Prepare chart data
  const progressData = {
    labels: progressHistory.slice(-10).map((p, i) => {
      const d = new Date(p.recorded_at);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [{
      label: 'Score Progress',
      data: progressHistory.slice(-10).map(p => parseFloat(p.value)),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#10b981',
      pointBorderColor: '#0f1a14',
      pointBorderWidth: 2,
      pointRadius: 5
    }]
  };

  const assessmentData = {
    labels: assessments.slice(-6).map(a => a.title?.substring(0, 15) || 'Assessment'),
    datasets: [{
      label: 'Score (%)',
      data: assessments.slice(-6).map(a => parseFloat(a.score)),
      backgroundColor: [
        'rgba(16, 185, 129, 0.7)',
        'rgba(52, 211, 153, 0.7)',
        'rgba(90, 125, 90, 0.7)',
        'rgba(163, 184, 163, 0.7)',
        'rgba(5, 150, 105, 0.7)',
        'rgba(4, 120, 87, 0.7)'
      ],
      borderColor: 'transparent',
      borderRadius: 8
    }]
  };

  const skillDistData = {
    labels: ['Technical', 'Tools', 'Soft Skills', 'Languages'],
    datasets: [{
      data: data?.latest_resume?.parsed_skills
        ? [
          (data.latest_resume.parsed_skills.technical || []).length,
          (data.latest_resume.parsed_skills.tools || []).length,
          (data.latest_resume.parsed_skills.soft || []).length,
          (data.latest_resume.parsed_skills.languages || []).length
        ]
        : [3, 2, 2, 1],
      backgroundColor: [
        'rgba(16, 185, 129, 0.8)',
        'rgba(52, 211, 153, 0.8)',
        'rgba(90, 125, 90, 0.8)',
        'rgba(163, 184, 163, 0.8)'
      ],
      borderColor: 'rgba(15, 26, 20, 0.8)',
      borderWidth: 3
    }]
  };

  return (
    <div className="page-container">
      <div className="dashboard-header animate-fadeInUp">
        <div>
          <h1>👋 Welcome back, {user?.name || 'User'}!</h1>
          <p>Track your placement readiness and skill improvement</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-row animate-fadeInUp stagger-1">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
            <HiOutlineTrendingUp />
          </div>
          <div className="stat-info">
            <span className="stat-value">{Math.round(summary.placement_score || 0)}%</span>
            <span className="stat-label">Placement Score</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #34d399, #10b981)' }}>
            <HiOutlineClipboardCheck />
          </div>
          <div className="stat-info">
            <span className="stat-value">{Math.round(summary.avg_assessment_score || 0)}%</span>
            <span className="stat-label">Avg Assessment</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, var(--sage-400), var(--sage-600))' }}>
            <HiOutlineAcademicCap />
          </div>
          <div className="stat-info">
            <span className="stat-value">{summary.total_assessments || 0}</span>
            <span className="stat-label">Assessments</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #059669, #047857)' }}>
            <HiOutlineLightBulb />
          </div>
          <div className="stat-info">
            <span className="stat-value">{summary.total_skills || 0}</span>
            <span className="stat-label">Skills Detected</span>
          </div>
        </div>
      </div>

      {/* Main Score + Skill Distribution */}
      <div className="dashboard-top-row animate-fadeInUp stagger-2">
        <div className="card gauge-card">
          <h3>Placement Readiness</h3>
          <ScoreGauge score={summary.placement_score || 0} size={200} label="Ready" />
          <p className="gauge-subtitle">
            {summary.placement_score >= 70
              ? '🎉 You\'re well-prepared for placements!'
              : summary.placement_score >= 40
                ? '📈 Good progress. Keep improving your skills!'
                : '🚀 Upload your resume to get started!'}
          </p>
        </div>

        <div className="card chart-card">
          <h3>Skill Distribution</h3>
          <div className="chart-wrap donut-wrap">
            <Doughnut
              data={skillDistData}
              options={{
                ...chartDefaults,
                scales: undefined,
                cutout: '65%',
                plugins: {
                  ...chartDefaults.plugins,
                  legend: { position: 'bottom', labels: { color: '#9cb3a3', padding: 16, font: { size: 12 } } }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row animate-fadeInUp stagger-3">
        <div className="card chart-card">
          <h3>Progress Over Time</h3>
          <div className="chart-wrap">
            {progressHistory.length > 0 ? (
              <Line data={progressData} options={chartDefaults} />
            ) : (
              <div className="chart-empty">
                <p>📊 Progress will appear here after your first assessment</p>
              </div>
            )}
          </div>
        </div>

        <div className="card chart-card">
          <h3>Assessment Scores</h3>
          <div className="chart-wrap">
            {assessments.length > 0 ? (
              <Bar data={assessmentData} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: false } } }} />
            ) : (
              <div className="chart-empty">
                <p>📝 Take assessments to see your scores here</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Assessments */}
      {assessments.length > 0 && (
        <div className="recent-section card animate-fadeInUp stagger-4">
          <h3>Recent Assessments</h3>
          <div className="recent-list">
            {assessments.slice(0, 5).map((a, i) => (
              <div key={i} className="recent-item">
                <div className="recent-left">
                  <HiOutlineDocumentText className="recent-icon" />
                  <div>
                    <span className="recent-title">{a.title}</span>
                    <span className="recent-date">
                      {a.completed_at ? new Date(a.completed_at).toLocaleDateString() : 'Pending'}
                    </span>
                  </div>
                </div>
                <div className="recent-right">
                  <span className={`recent-score ${parseFloat(a.score) >= 70 ? 'high' : parseFloat(a.score) >= 40 ? 'mid' : 'low'}`}>
                    {Math.round(parseFloat(a.score))}%
                  </span>
                  <span className="recent-detail">{a.correct_answers}/{a.total_questions}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="quick-actions animate-fadeInUp stagger-5">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <a href="/predict" className="action-card card">
            <span className="action-emoji">📄</span>
            <span>Upload Resume</span>
          </a>
          <a href="/skills" className="action-card card">
            <span className="action-emoji">💡</span>
            <span>View Skill Gaps</span>
          </a>
          <a href="/assessment" className="action-card card">
            <span className="action-emoji">📝</span>
            <span>Take Assessment</span>
          </a>
          <a href="/roadmaps" className="action-card card">
            <span className="action-emoji">🗺️</span>
            <span>Learning Paths</span>
          </a>
        </div>
      </div>
    </div>
  );
}
