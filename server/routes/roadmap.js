const express = require('express');
const router = express.Router();

// Static learning roadmaps data
const roadmaps = [
  {
    id: 'fullstack',
    title: 'Full Stack Developer',
    description: 'Master both frontend and backend technologies to build complete web applications.',
    icon: '🌐',
    duration: '6-9 months',
    difficulty: 'Intermediate',
    steps: [
      {
        phase: 'Foundation',
        duration: '4 weeks',
        skills: ['HTML5', 'CSS3', 'JavaScript ES6+'],
        description: 'Build a strong foundation in web fundamentals',
        resources: [
          { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', type: 'Documentation' },
          { title: 'freeCodeCamp', url: 'https://freecodecamp.org', type: 'Course' },
          { title: 'JavaScript.info', url: 'https://javascript.info', type: 'Tutorial' }
        ]
      },
      {
        phase: 'Frontend Framework',
        duration: '6 weeks',
        skills: ['React', 'State Management', 'React Router', 'Hooks'],
        description: 'Learn React and modern frontend development',
        resources: [
          { title: 'React Official Docs', url: 'https://react.dev', type: 'Documentation' },
          { title: 'Scrimba React Course', url: 'https://scrimba.com', type: 'Course' }
        ]
      },
      {
        phase: 'Backend Development',
        duration: '6 weeks',
        skills: ['Node.js', 'Express.js', 'REST APIs', 'Authentication'],
        description: 'Build server-side applications and APIs',
        resources: [
          { title: 'Node.js Documentation', url: 'https://nodejs.org/docs', type: 'Documentation' },
          { title: 'The Odin Project', url: 'https://theodinproject.com', type: 'Course' }
        ]
      },
      {
        phase: 'Database & ORM',
        duration: '4 weeks',
        skills: ['MySQL', 'MongoDB', 'Sequelize', 'Database Design'],
        description: 'Master database management and data modeling',
        resources: [
          { title: 'SQL Tutorial', url: 'https://w3schools.com/sql', type: 'Tutorial' },
          { title: 'MongoDB University', url: 'https://university.mongodb.com', type: 'Course' }
        ]
      },
      {
        phase: 'DevOps & Deployment',
        duration: '4 weeks',
        skills: ['Git', 'Docker', 'CI/CD', 'Cloud Deployment'],
        description: 'Learn deployment, containerization, and DevOps practices',
        resources: [
          { title: 'Docker Docs', url: 'https://docs.docker.com', type: 'Documentation' },
          { title: 'GitHub Actions', url: 'https://docs.github.com/actions', type: 'Documentation' }
        ]
      },
      {
        phase: 'Advanced Topics',
        duration: '4 weeks',
        skills: ['TypeScript', 'Testing', 'Performance Optimization', 'Security'],
        description: 'Polish skills with advanced concepts and best practices',
        resources: [
          { title: 'TypeScript Handbook', url: 'https://typescriptlang.org/docs', type: 'Documentation' },
          { title: 'Testing JavaScript', url: 'https://testingjavascript.com', type: 'Course' }
        ]
      }
    ]
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    description: 'Learn to analyze data, create insights, and drive business decisions with data.',
    icon: '📊',
    duration: '4-6 months',
    difficulty: 'Beginner',
    steps: [
      {
        phase: 'Data Fundamentals',
        duration: '3 weeks',
        skills: ['Statistics', 'Excel', 'Data Literacy'],
        description: 'Build a foundation in data concepts and statistics',
        resources: [
          { title: 'Khan Academy Statistics', url: 'https://khanacademy.org/math/statistics', type: 'Course' },
          { title: 'Google Data Analytics', url: 'https://coursera.org', type: 'Certification' }
        ]
      },
      {
        phase: 'SQL & Databases',
        duration: '4 weeks',
        skills: ['SQL', 'Database Querying', 'Data Modeling'],
        description: 'Master SQL for data extraction and manipulation',
        resources: [
          { title: 'SQLZoo', url: 'https://sqlzoo.net', type: 'Interactive' },
          { title: 'Mode SQL Tutorial', url: 'https://mode.com/sql-tutorial', type: 'Tutorial' }
        ]
      },
      {
        phase: 'Python for Data',
        duration: '5 weeks',
        skills: ['Python', 'Pandas', 'NumPy', 'Data Cleaning'],
        description: 'Use Python for data manipulation and analysis',
        resources: [
          { title: 'Python for Data Analysis', url: 'https://wesmckinney.com/book', type: 'Book' },
          { title: 'DataCamp', url: 'https://datacamp.com', type: 'Course' }
        ]
      },
      {
        phase: 'Data Visualization',
        duration: '4 weeks',
        skills: ['Matplotlib', 'Seaborn', 'Tableau', 'Power BI'],
        description: 'Create compelling data visualizations',
        resources: [
          { title: 'Tableau Public', url: 'https://public.tableau.com', type: 'Tool' },
          { title: 'Storytelling with Data', url: 'https://storytellingwithdata.com', type: 'Book' }
        ]
      },
      {
        phase: 'Advanced Analytics',
        duration: '4 weeks',
        skills: ['Machine Learning Basics', 'A/B Testing', 'Predictive Modeling'],
        description: 'Apply advanced analytical techniques',
        resources: [
          { title: 'Kaggle Learn', url: 'https://kaggle.com/learn', type: 'Course' },
          { title: 'Scikit-learn Docs', url: 'https://scikit-learn.org', type: 'Documentation' }
        ]
      }
    ]
  },
  {
    id: 'ai-engineer',
    title: 'AI/ML Engineer',
    description: 'Build intelligent systems using machine learning and deep learning technologies.',
    icon: '🤖',
    duration: '8-12 months',
    difficulty: 'Advanced',
    steps: [
      {
        phase: 'Math Foundations',
        duration: '4 weeks',
        skills: ['Linear Algebra', 'Calculus', 'Probability', 'Statistics'],
        description: 'Build the mathematical foundation for ML',
        resources: [
          { title: '3Blue1Brown', url: 'https://3blue1brown.com', type: 'Video' },
          { title: 'Mathematics for ML', url: 'https://mml-book.github.io', type: 'Book' }
        ]
      },
      {
        phase: 'Python & Data Science',
        duration: '4 weeks',
        skills: ['Python', 'NumPy', 'Pandas', 'Scikit-learn'],
        description: 'Master Python ecosystem for data science',
        resources: [
          { title: 'Python Data Science Handbook', url: 'https://jakevdp.github.io/PythonDataScienceHandbook', type: 'Book' }
        ]
      },
      {
        phase: 'Machine Learning',
        duration: '8 weeks',
        skills: ['Supervised Learning', 'Unsupervised Learning', 'Model Evaluation', 'Feature Engineering'],
        description: 'Learn core machine learning algorithms and techniques',
        resources: [
          { title: 'Andrew Ng ML Course', url: 'https://coursera.org/learn/machine-learning', type: 'Course' },
          { title: 'Hands-On ML Book', url: 'https://oreilly.com', type: 'Book' }
        ]
      },
      {
        phase: 'Deep Learning',
        duration: '8 weeks',
        skills: ['Neural Networks', 'TensorFlow', 'PyTorch', 'CNNs', 'RNNs', 'Transformers'],
        description: 'Master deep learning architectures',
        resources: [
          { title: 'Deep Learning Specialization', url: 'https://coursera.org', type: 'Course' },
          { title: 'Fast.ai', url: 'https://fast.ai', type: 'Course' }
        ]
      },
      {
        phase: 'NLP & Computer Vision',
        duration: '6 weeks',
        skills: ['NLP', 'Computer Vision', 'Hugging Face', 'Object Detection'],
        description: 'Specialize in NLP and/or Computer Vision',
        resources: [
          { title: 'Hugging Face Course', url: 'https://huggingface.co/course', type: 'Course' },
          { title: 'CS231n', url: 'https://cs231n.stanford.edu', type: 'Course' }
        ]
      },
      {
        phase: 'MLOps & Production',
        duration: '4 weeks',
        skills: ['MLflow', 'Docker', 'Model Deployment', 'API Integration'],
        description: 'Deploy and maintain ML models in production',
        resources: [
          { title: 'Made With ML', url: 'https://madewithml.com', type: 'Course' },
          { title: 'MLOps Guide', url: 'https://ml-ops.org', type: 'Guide' }
        ]
      }
    ]
  },
  {
    id: 'cloud-engineer',
    title: 'Cloud Engineer',
    description: 'Design, deploy, and manage cloud infrastructure and services.',
    icon: '☁️',
    duration: '5-7 months',
    difficulty: 'Intermediate',
    steps: [
      {
        phase: 'Cloud Fundamentals',
        duration: '3 weeks',
        skills: ['Cloud Concepts', 'Networking Basics', 'Virtualization'],
        description: 'Understand cloud computing fundamentals',
        resources: [
          { title: 'AWS Cloud Practitioner', url: 'https://aws.amazon.com/certification', type: 'Certification' }
        ]
      },
      {
        phase: 'Linux & Scripting',
        duration: '4 weeks',
        skills: ['Linux', 'Bash', 'Python Scripting', 'CLI Tools'],
        description: 'Master Linux and automation scripting',
        resources: [
          { title: 'Linux Journey', url: 'https://linuxjourney.com', type: 'Tutorial' }
        ]
      },
      {
        phase: 'Cloud Services',
        duration: '6 weeks',
        skills: ['AWS/Azure/GCP', 'Compute', 'Storage', 'Databases', 'IAM'],
        description: 'Deep dive into cloud platform services',
        resources: [
          { title: 'A Cloud Guru', url: 'https://acloudguru.com', type: 'Course' }
        ]
      },
      {
        phase: 'Containers & Orchestration',
        duration: '5 weeks',
        skills: ['Docker', 'Kubernetes', 'Container Registry', 'Helm'],
        description: 'Containerize and orchestrate applications',
        resources: [
          { title: 'Kubernetes Docs', url: 'https://kubernetes.io/docs', type: 'Documentation' }
        ]
      },
      {
        phase: 'Infrastructure as Code',
        duration: '4 weeks',
        skills: ['Terraform', 'CloudFormation', 'Ansible', 'CI/CD Pipelines'],
        description: 'Automate infrastructure management',
        resources: [
          { title: 'Terraform Tutorials', url: 'https://learn.hashicorp.com/terraform', type: 'Tutorial' }
        ]
      }
    ]
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity Analyst',
    description: 'Protect systems and networks from digital threats and vulnerabilities.',
    icon: '🔒',
    duration: '6-8 months',
    difficulty: 'Intermediate',
    steps: [
      {
        phase: 'Security Fundamentals',
        duration: '3 weeks',
        skills: ['CIA Triad', 'Risk Management', 'Security Frameworks'],
        description: 'Learn core security concepts and principles',
        resources: [
          { title: 'CompTIA Security+', url: 'https://comptia.org', type: 'Certification' }
        ]
      },
      {
        phase: 'Networking & Protocols',
        duration: '4 weeks',
        skills: ['TCP/IP', 'DNS', 'Firewalls', 'VPN', 'IDS/IPS'],
        description: 'Master network security fundamentals',
        resources: [
          { title: 'Cybrary', url: 'https://cybrary.it', type: 'Course' }
        ]
      },
      {
        phase: 'Ethical Hacking',
        duration: '6 weeks',
        skills: ['Penetration Testing', 'OWASP Top 10', 'Kali Linux', 'Vulnerability Assessment'],
        description: 'Learn offensive security techniques',
        resources: [
          { title: 'TryHackMe', url: 'https://tryhackme.com', type: 'Interactive' },
          { title: 'HackTheBox', url: 'https://hackthebox.com', type: 'Interactive' }
        ]
      },
      {
        phase: 'Incident Response',
        duration: '4 weeks',
        skills: ['SIEM', 'Log Analysis', 'Forensics', 'Incident Handling'],
        description: 'Detect and respond to security incidents',
        resources: [
          { title: 'SANS Incident Response', url: 'https://sans.org', type: 'Course' }
        ]
      },
      {
        phase: 'Cloud Security',
        duration: '4 weeks',
        skills: ['Cloud Security', 'IAM', 'Encryption', 'Compliance'],
        description: 'Secure cloud environments and services',
        resources: [
          { title: 'AWS Security Specialty', url: 'https://aws.amazon.com', type: 'Certification' }
        ]
      }
    ]
  }
];

// GET /api/roadmaps
router.get('/', (req, res) => {
  res.json({
    roadmaps: roadmaps.map(r => ({
      id: r.id,
      title: r.title,
      description: r.description,
      icon: r.icon,
      duration: r.duration,
      difficulty: r.difficulty,
      totalPhases: r.steps.length,
      totalSkills: r.steps.reduce((sum, s) => sum + s.skills.length, 0)
    }))
  });
});

// GET /api/roadmaps/:id
router.get('/:id', (req, res) => {
  const roadmap = roadmaps.find(r => r.id === req.params.id);
  if (!roadmap) return res.status(404).json({ error: 'Roadmap not found.' });
  res.json({ roadmap });
});

module.exports = router;
