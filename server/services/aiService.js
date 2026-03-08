const { GoogleGenerativeAI } = require('@google/generative-ai');

// ============================================
// Replace FILL_API_KEY with your Gemini API key
// ============================================
const API_KEY = process.env.API_KEY;

let genAI = null;
let model = null;

try {
  genAI = new GoogleGenerativeAI(API_KEY);
  model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
} catch (e) {
  console.warn('⚠️  Gemini AI not configured. Set your API key in services/aiService.js');
}

const isConfigured = () => API_KEY !== process.env.API_KEY && model !== null;

// Parse resume text and extract skills
async function parseResume(resumeText) {
  if (!isConfigured()) {
    return getFallbackResumeData(resumeText);
  }

  try {
    const prompt = `Analyze the following resume text and extract information in JSON format.
Return ONLY valid JSON with this exact structure:
{
  "skills": {
    "technical": ["skill1", "skill2"],
    "soft": ["skill1", "skill2"],
    "tools": ["tool1", "tool2"],
    "languages": ["lang1", "lang2"]
  },
  "experience_level": "entry|mid|senior",
  "education": "brief education summary",
  "experience_years": 0,
  "strengths": ["strength1", "strength2"],
  "placement_score": 0-100,
  "score_breakdown": {
    "technical_skills": 0-100,
    "experience": 0-100,
    "education": 0-100,
    "overall_readiness": 0-100
  }
}

Resume text:
${resumeText}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    const jsonStr = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('AI parsing error:', error.message);
    return getFallbackResumeData(resumeText);
  }
}

// Analyze skill gaps compared to industry requirements
async function analyzeSkillGap(skills, targetRole = 'Full Stack Developer') {
  if (!isConfigured()) {
    return getFallbackSkillGap(skills);
  }

  try {
    const prompt = `Given these skills: ${JSON.stringify(skills)}
    
Analyze the skill gap for a "${targetRole}" role. Return ONLY valid JSON:
{
  "missing_skills": [
    {"skill": "name", "importance": "critical|high|medium", "description": "why this skill matters"}
  ],
  "recommended_skills": [
    {"skill": "name", "priority": "high|medium|low", "reason": "why to learn this"}
  ],
  "improvement_areas": [
    {"area": "name", "current_level": "beginner|intermediate|advanced", "target_level": "intermediate|advanced|expert", "suggestion": "how to improve"}
  ],
  "industry_match_score": 0-100
}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    const jsonStr = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('AI skill gap error:', error.message);
    return getFallbackSkillGap(skills);
  }
}

// Generate assessment questions based on skills and gaps
async function generateQuestions(skills, gaps, count = 10) {
  if (!isConfigured()) {
    return getFallbackQuestions(skills);
  }

  try {
    const prompt = `Generate ${count} multiple-choice assessment questions based on these skills: ${JSON.stringify(skills)}
And these skill gaps: ${JSON.stringify(gaps)}

Return ONLY valid JSON array:
[
  {
    "id": 1,
    "question": "question text",
    "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
    "correct_answer": "A",
    "skill_area": "related skill",
    "difficulty": "easy|medium|hard",
    "explanation": "why this answer is correct"
  }
]`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    const jsonStr = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('AI question generation error:', error.message);
    return getFallbackQuestions(skills);
  }
}

// ============================
// Fallback data when AI is not configured
// ============================

function getFallbackResumeData(text) {
  const lowerText = (text || '').toLowerCase();
  const skillKeywords = {
    technical: ['javascript', 'python', 'java', 'react', 'node.js', 'html', 'css', 'sql', 'mongodb', 'typescript', 'c++', 'c#', 'php', 'ruby', 'swift', 'kotlin', 'go', 'rust', 'angular', 'vue.js', 'django', 'flask', 'spring', 'express', 'next.js', 'tensorflow', 'pytorch'],
    tools: ['git', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'jenkins', 'jira', 'figma', 'postman', 'vs code', 'linux', 'nginx', 'redis', 'elasticsearch'],
    soft: ['leadership', 'communication', 'teamwork', 'problem-solving', 'analytical', 'creative', 'management', 'collaboration'],
    languages: ['english', 'spanish', 'french', 'german', 'mandarin', 'hindi', 'arabic']
  };

  const found = { technical: [], soft: [], tools: [], languages: [] };
  for (const [category, keywords] of Object.entries(skillKeywords)) {
    for (const kw of keywords) {
      if (lowerText.includes(kw)) found[category].push(kw);
    }
  }

  if (found.technical.length === 0) found.technical = ['javascript', 'html', 'css'];
  if (found.soft.length === 0) found.soft = ['communication', 'teamwork'];

  const techScore = Math.min(100, found.technical.length * 12);
  const score = Math.min(100, Math.round((techScore * 0.5) + (found.tools.length * 5) + (found.soft.length * 3) + 20));

  return {
    skills: found,
    experience_level: score > 70 ? 'mid' : 'entry',
    education: 'Detected from resume',
    experience_years: Math.floor(score / 25),
    strengths: found.technical.slice(0, 3),
    placement_score: score,
    score_breakdown: {
      technical_skills: techScore,
      experience: Math.min(100, score - 10),
      education: 60,
      overall_readiness: score
    }
  };
}

function getFallbackSkillGap(skills) {
  const allSkills = [
    ...(skills.technical || []),
    ...(skills.tools || [])
  ];

  const industryRequired = [
    { skill: 'React', importance: 'critical' },
    { skill: 'Node.js', importance: 'critical' },
    { skill: 'TypeScript', importance: 'high' },
    { skill: 'Docker', importance: 'high' },
    { skill: 'AWS', importance: 'high' },
    { skill: 'System Design', importance: 'critical' },
    { skill: 'CI/CD', importance: 'medium' },
    { skill: 'GraphQL', importance: 'medium' },
    { skill: 'Redis', importance: 'medium' },
    { skill: 'Testing (Jest)', importance: 'high' }
  ];

  const missing = industryRequired
    .filter(r => !allSkills.some(s => s.toLowerCase().includes(r.skill.toLowerCase())))
    .map(r => ({ ...r, description: `${r.skill} is ${r.importance} for industry roles` }));

  return {
    missing_skills: missing,
    recommended_skills: [
      { skill: 'Cloud Computing', priority: 'high', reason: 'Essential for modern deployments' },
      { skill: 'Data Structures & Algorithms', priority: 'high', reason: 'Required for technical interviews' },
      { skill: 'Microservices', priority: 'medium', reason: 'Industry standard architecture pattern' }
    ],
    improvement_areas: [
      { area: 'Backend Development', current_level: 'beginner', target_level: 'intermediate', suggestion: 'Build REST APIs with Node.js and Express' },
      { area: 'DevOps', current_level: 'beginner', target_level: 'intermediate', suggestion: 'Learn Docker and CI/CD pipelines' },
      { area: 'System Design', current_level: 'beginner', target_level: 'intermediate', suggestion: 'Study scalability patterns and distributed systems' }
    ],
    industry_match_score: Math.min(100, allSkills.length * 8)
  };
}

function getFallbackQuestions(skills) {
  const allSkills = [...(skills.technical || ['JavaScript']), ...(skills.tools || [])];
  const questions = [
    {
      id: 1, question: 'What is the output of typeof null in JavaScript?',
      options: ['A) "null"', 'B) "undefined"', 'C) "object"', 'D) "boolean"'],
      correct_answer: 'C', skill_area: 'JavaScript', difficulty: 'medium',
      explanation: 'typeof null returns "object" due to a historical bug in JavaScript.'
    },
    {
      id: 2, question: 'Which HTTP method is idempotent?',
      options: ['A) POST', 'B) PUT', 'C) PATCH', 'D) None'],
      correct_answer: 'B', skill_area: 'Web Development', difficulty: 'easy',
      explanation: 'PUT is idempotent; multiple identical requests produce the same result.'
    },
    {
      id: 3, question: 'What does SQL JOIN do?',
      options: ['A) Deletes rows', 'B) Combines rows from tables', 'C) Creates indexes', 'D) Drops tables'],
      correct_answer: 'B', skill_area: 'SQL', difficulty: 'easy',
      explanation: 'JOIN combines rows from two or more tables based on a related column.'
    },
    {
      id: 4, question: 'What is the time complexity of binary search?',
      options: ['A) O(n)', 'B) O(n²)', 'C) O(log n)', 'D) O(1)'],
      correct_answer: 'C', skill_area: 'Data Structures', difficulty: 'medium',
      explanation: 'Binary search divides the array in half each step, giving O(log n).'
    },
    {
      id: 5, question: 'Which React hook is used for side effects?',
      options: ['A) useState', 'B) useEffect', 'C) useContext', 'D) useReducer'],
      correct_answer: 'B', skill_area: 'React', difficulty: 'easy',
      explanation: 'useEffect handles side effects like data fetching and subscriptions.'
    },
    {
      id: 6, question: 'What does REST stand for?',
      options: ['A) Representational State Transfer', 'B) Remote Execution Standard', 'C) Request State Transformation', 'D) Resource State Transfer'],
      correct_answer: 'A', skill_area: 'Web Development', difficulty: 'easy',
      explanation: 'REST stands for Representational State Transfer.'
    },
    {
      id: 7, question: 'What is the purpose of Docker?',
      options: ['A) Version control', 'B) Containerization', 'C) Database management', 'D) Code compilation'],
      correct_answer: 'B', skill_area: 'DevOps', difficulty: 'easy',
      explanation: 'Docker packages applications into containers for consistent deployment.'
    },
    {
      id: 8, question: 'Which data structure uses FIFO ordering?',
      options: ['A) Stack', 'B) Queue', 'C) Tree', 'D) Graph'],
      correct_answer: 'B', skill_area: 'Data Structures', difficulty: 'easy',
      explanation: 'Queue follows First-In-First-Out (FIFO) ordering.'
    },
    {
      id: 9, question: 'What is a closure in JavaScript?',
      options: ['A) A CSS technique', 'B) A function with access to outer scope', 'C) A database query', 'D) An HTML element'],
      correct_answer: 'B', skill_area: 'JavaScript', difficulty: 'medium',
      explanation: 'A closure is a function that retains access to variables from its outer scope.'
    },
    {
      id: 10, question: 'What is the purpose of an index in a database?',
      options: ['A) To encrypt data', 'B) To speed up queries', 'C) To compress data', 'D) To normalize tables'],
      correct_answer: 'B', skill_area: 'SQL', difficulty: 'medium',
      explanation: 'Indexes improve query performance by allowing faster data retrieval.'
    }
  ];

  return questions;
}

module.exports = { parseResume, analyzeSkillGap, generateQuestions, isConfigured };
