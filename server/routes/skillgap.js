const express = require('express');
const { Resume, SkillGap } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { analyzeSkillGap } = require('../services/aiService');

const router = express.Router();

// GET /api/skillgap/:resumeId
router.get('/:resumeId', authMiddleware, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      where: { id: req.params.resumeId, user_id: req.user.id }
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found.' });
    }

    // Check for existing analysis
    let skillGap = await SkillGap.findOne({
      where: { resume_id: resume.id, user_id: req.user.id }
    });

    if (!skillGap) {
      // Generate new analysis
      const analysis = await analyzeSkillGap(resume.parsed_skills || {});

      skillGap = await SkillGap.create({
        user_id: req.user.id,
        resume_id: resume.id,
        missing_skills: analysis.missing_skills,
        recommended_skills: analysis.recommended_skills,
        improvement_areas: analysis.improvement_areas,
        industry_match_score: analysis.industry_match_score || 0
      });
    }

    res.json({
      skill_gap: skillGap,
      resume_skills: resume.parsed_skills,
      placement_score: resume.placement_score
    });
  } catch (error) {
    console.error('Skill gap error:', error);
    res.status(500).json({ error: 'Failed to analyze skill gaps.' });
  }
});

// GET /api/skillgap/latest/me
router.get('/latest/me', authMiddleware, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      where: { user_id: req.user.id },
      order: [['uploaded_at', 'DESC']]
    });

    if (!resume) {
      return res.status(404).json({ error: 'No resume found. Please upload a resume first.' });
    }

    let skillGap = await SkillGap.findOne({
      where: { resume_id: resume.id, user_id: req.user.id }
    });

    if (!skillGap) {
      const analysis = await analyzeSkillGap(resume.parsed_skills || {});
      skillGap = await SkillGap.create({
        user_id: req.user.id,
        resume_id: resume.id,
        missing_skills: analysis.missing_skills,
        recommended_skills: analysis.recommended_skills,
        improvement_areas: analysis.improvement_areas,
        industry_match_score: analysis.industry_match_score || 0
      });
    }

    res.json({
      skill_gap: skillGap,
      resume_skills: resume.parsed_skills,
      placement_score: resume.placement_score
    });
  } catch (error) {
    console.error('Skill gap error:', error);
    res.status(500).json({ error: 'Failed to analyze skill gaps.' });
  }
});

module.exports = router;
