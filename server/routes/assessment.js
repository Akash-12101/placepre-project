const express = require('express');
const { Assessment, Resume, SkillGap, Progress } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { generateQuestions } = require('../services/aiService');

const router = express.Router();

// POST /api/assessment/generate
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { skill_area, count = 10 } = req.body;

    // Get user's latest resume and skill gaps
    const resume = await Resume.findOne({
      where: { user_id: req.user.id },
      order: [['uploaded_at', 'DESC']]
    });

    const skills = resume ? resume.parsed_skills || {} : { technical: ['general'] };

    let gaps = [];
    if (resume) {
      const skillGap = await SkillGap.findOne({
        where: { resume_id: resume.id, user_id: req.user.id }
      });
      gaps = skillGap ? skillGap.missing_skills || [] : [];
    }

    // Generate questions
    const questions = await generateQuestions(skills, gaps, count);

    // Store assessment
    const assessment = await Assessment.create({
      user_id: req.user.id,
      title: skill_area ? `${skill_area} Assessment` : 'Skill Assessment',
      skill_area: skill_area || 'General',
      questions: questions,
      total_questions: questions.length,
      status: 'pending'
    });

    res.status(201).json({
      assessment: {
        id: assessment.id,
        title: assessment.title,
        skill_area: assessment.skill_area,
        questions: questions.map(q => ({
          id: q.id,
          question: q.question,
          options: q.options,
          skill_area: q.skill_area,
          difficulty: q.difficulty
        })),
        total_questions: questions.length
      }
    });
  } catch (error) {
    console.error('Assessment generation error:', error);
    res.status(500).json({ error: 'Failed to generate assessment.' });
  }
});

// POST /api/assessment/submit
router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { assessment_id, answers } = req.body;

    const assessment = await Assessment.findOne({
      where: { id: assessment_id, user_id: req.user.id }
    });

    if (!assessment) {
      return res.status(404).json({ error: 'Assessment not found.' });
    }

    const questions = assessment.questions;
    let correctCount = 0;
    const detailedResults = [];

    for (const q of questions) {
      const userAnswer = answers[q.id] || answers[String(q.id)];
      const isCorrect = userAnswer === q.correct_answer;
      if (isCorrect) correctCount++;

      detailedResults.push({
        id: q.id,
        question: q.question,
        user_answer: userAnswer || 'Not answered',
        correct_answer: q.correct_answer,
        is_correct: isCorrect,
        explanation: q.explanation,
        skill_area: q.skill_area
      });
    }

    const score = Math.round((correctCount / questions.length) * 100);

    // Update assessment
    await assessment.update({
      user_answers: answers,
      score: score,
      correct_answers: correctCount,
      status: 'completed',
      completed_at: new Date()
    });

    // Record progress
    await Progress.create({
      user_id: req.user.id,
      metric_type: 'assessment_score',
      metric_label: assessment.title,
      value: score
    });

    res.json({
      score,
      correct_answers: correctCount,
      total_questions: questions.length,
      percentage: score,
      results: detailedResults
    });
  } catch (error) {
    console.error('Assessment submission error:', error);
    res.status(500).json({ error: 'Failed to submit assessment.' });
  }
});

// GET /api/assessment/history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const assessments = await Assessment.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      attributes: ['id', 'title', 'skill_area', 'score', 'total_questions', 'correct_answers', 'status', 'completed_at', 'created_at']
    });
    res.json({ assessments });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch assessment history.' });
  }
});

module.exports = router;
