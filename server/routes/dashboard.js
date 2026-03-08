const express = require('express');
const { Resume, Assessment, Progress, SkillGap } = require('../models');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/dashboard/:userId
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get latest resume
    const latestResume = await Resume.findOne({
      where: { user_id: userId },
      order: [['uploaded_at', 'DESC']],
      attributes: ['id', 'filename', 'placement_score', 'parsed_skills', 'score_breakdown', 'uploaded_at']
    });

    // Get all assessments
    const assessments = await Assessment.findAll({
      where: { user_id: userId, status: 'completed' },
      order: [['completed_at', 'DESC']],
      attributes: ['id', 'title', 'skill_area', 'score', 'total_questions', 'correct_answers', 'completed_at']
    });

    // Get progress history
    const progressHistory = await Progress.findAll({
      where: { user_id: userId },
      order: [['recorded_at', 'ASC']],
      attributes: ['metric_type', 'metric_label', 'value', 'recorded_at']
    });

    // Get skill gaps
    let skillGap = null;
    if (latestResume) {
      skillGap = await SkillGap.findOne({
        where: { user_id: userId, resume_id: latestResume.id }
      });
    }

    // Calculate summary stats
    const avgAssessmentScore = assessments.length > 0
      ? Math.round(assessments.reduce((sum, a) => sum + parseFloat(a.score), 0) / assessments.length)
      : 0;

    const totalAssessments = assessments.length;
    const placementScore = latestResume ? parseFloat(latestResume.placement_score) : 0;

    const skillCount = latestResume && latestResume.parsed_skills
      ? Object.values(latestResume.parsed_skills).flat().length
      : 0;

    res.json({
      summary: {
        placement_score: placementScore,
        avg_assessment_score: avgAssessmentScore,
        total_assessments: totalAssessments,
        total_skills: skillCount,
        industry_match: skillGap ? parseFloat(skillGap.industry_match_score) : 0
      },
      latest_resume: latestResume,
      assessments: assessments.slice(0, 10),
      progress_history: progressHistory,
      skill_gap: skillGap
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to load dashboard data.' });
  }
});

module.exports = router;
