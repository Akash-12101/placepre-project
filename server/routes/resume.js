const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Resume, Progress } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { parseResume } = require('../services/aiService');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files (PNG, JPG, WebP) are allowed.'));
    }
  }
});

// POST /api/resume/upload
router.post('/upload', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    let rawText = '';

    // Extract text based on file type
    if (req.file.mimetype === 'application/pdf') {
      try {
        const pdfParse = require('pdf-parse');
        const dataBuffer = fs.readFileSync(req.file.path);
        const pdfData = await pdfParse(dataBuffer);
        rawText = pdfData.text;
      } catch (e) {
        rawText = 'PDF text extraction failed. Using filename for analysis: ' + req.file.originalname;
      }
    } else {
      // For images, use Tesseract OCR
      try {
        const Tesseract = require('tesseract.js');
        const { data: { text } } = await Tesseract.recognize(req.file.path, 'eng');
        rawText = text;
      } catch (e) {
        rawText = 'Image OCR failed. Using filename for analysis: ' + req.file.originalname;
      }
    }

    // Parse resume with AI
    const parsed = await parseResume(rawText);

    // Save to database
    const resume = await Resume.create({
      user_id: req.user.id,
      filename: req.file.originalname,
      file_path: req.file.path,
      raw_text: rawText,
      parsed_skills: parsed.skills,
      placement_score: parsed.placement_score || 0,
      score_breakdown: parsed.score_breakdown || {}
    });

    // Record progress
    await Progress.create({
      user_id: req.user.id,
      metric_type: 'placement_score',
      metric_label: 'Resume Analysis',
      value: parsed.placement_score || 0
    });

    res.status(201).json({
      message: 'Resume uploaded and analyzed successfully',
      resume: {
        id: resume.id,
        filename: resume.filename,
        parsed_skills: parsed.skills,
        placement_score: parsed.placement_score,
        score_breakdown: parsed.score_breakdown,
        experience_level: parsed.experience_level,
        strengths: parsed.strengths,
        uploaded_at: resume.uploaded_at
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process resume.' });
  }
});

// GET /api/resume/latest
router.get('/latest', authMiddleware, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      where: { user_id: req.user.id },
      order: [['uploaded_at', 'DESC']]
    });
    if (!resume) return res.status(404).json({ error: 'No resume found.' });
    res.json({ resume });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resume.' });
  }
});

// GET /api/resume/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    if (!resume) return res.status(404).json({ error: 'Resume not found.' });
    res.json({ resume });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resume.' });
  }
});

// GET /api/resume/all
router.get('/', authMiddleware, async (req, res) => {
  try {
    const resumes = await Resume.findAll({
      where: { user_id: req.user.id },
      order: [['uploaded_at', 'DESC']],
      attributes: ['id', 'filename', 'placement_score', 'parsed_skills', 'uploaded_at']
    });
    res.json({ resumes });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resumes.' });
  }
});

module.exports = router;
