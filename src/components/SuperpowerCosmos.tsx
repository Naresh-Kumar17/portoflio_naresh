import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { projects } from '../data/projects';
import { createFilament, type WorldPoint, type FilamentOccluder } from './cosmosFilaments';
import './SuperpowerCosmos.css';

interface DrawnLabelBox {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/* ── Naresh Kumar Data Science Constellation Dataset ── */
const NARESH_DB = {
  N: [
    /* ── UPPER-LEFT ANCHOR: NARESH ── */
    {
      id: "naresh",
      name: "Naresh",
      region: "entry",
      x: -16.0,
      y: 10.0,
      r: 1.85,
      z: 0,
      labelPos: "top",
      kicker: "Data Science Student & ML Practitioner",
      links: [
        ["Featured Projects", "/projects"],
        ["GitHub · Naresh-Kumar17", "https://github.com/Naresh-Kumar17"],
        ["Portfolio Repository", "https://github.com/Naresh-Kumar17/portoflio_naresh"]
      ],
      sum: "Data Science undergraduate at FAST-NUCES Karachi turning statistical pipelines and machine learning algorithms into empirical decisions.",
      body: "Pursuing BS Data Science at National University of Computer and Emerging Sciences (FAST-NUCES) Karachi. Passionate about machine learning pipelines, time-series forecasting, statistical modeling, and interactive visual computing. Focused on mastering foundational theory first, then engineering reproducible computational systems that solve real-world problems.",
      cap: "Naresh Kumar · FAST-NUCES Karachi",
      photo: "/profile.png",
      role: "Student, Data Scientist & ML Practitioner",
      duration: "FAST-NUCES Karachi · 2025 → 2029",
      impact: "Designing robust machine learning classifiers, time-series forecasting models, and reproducible data pipelines.",
      scope: "Core focus on Machine Learning, Statistical Inference, Data Structures & Algorithms, with practical implementations in Python, C++, and Web technologies.",
      skills: [
        ["Python & ML Libraries", "core"],
        ["Support Vector Machines (SVM)", "core"],
        ["Time-Series Forecasting", "core"],
        ["C++ & Systems", "core"],
        ["AWS Amplify & Web Dev", "core"]
      ],
      story: "My journey started with a fascination for patterns in data and algorithmic logic. Studying Data Science at FAST-NUCES provides the rigorous mathematical backing, empirical experimentation, and software design skills needed to build production-grade intelligent systems."
    },

    /* ── SPOKE 1: UP-LEFT → SKILLS (IN-PAGE CASE STUDY) ── */
    {
      id: "skills_hub",
      name: "Skills",
      region: "skills",
      x: -42.0,
      y: 28.0,
      r: 1.5,
      z: 0.15,
      labelPos: "left",
      kicker: "Core Competencies & Case Studies",
      links: [],
      sum: "In-page technical case study covering Python ML, C++ systems, and modern Web engineering.",
      body: "In-depth case study of computational capabilities: 1. Python with Machine Learning Libraries (scikit-learn, pandas, NumPy, Matplotlib, Seaborn, SMOTE, FastAPI). 2. C++ & Systems Programming (OOP Architecture, Data Structures & Algorithms, Memory Efficiency). 3. Web Development & Cloud Deployment (React 19, TypeScript, HTML5 Canvas 2D perspective engine, AWS Amplify Hosting). 4. Environmental Time-Series Forecasting (Air Quality, STL decomposition).",
      cap: "Technical Superpowers",
      role: "Core Capabilities",
      duration: "Continual Mastery",
      skills: [
        ["Python & ML Ecosystem", "core"],
        ["C++ & OOP Architecture", "core"],
        ["React 19 & TypeScript", "core"],
        ["AWS Amplify Hosting", "core"]
      ]
    },

    /* ── SPOKE 2: STRAIGHT LEFT → ABOUT ── */
    {
      id: "about_me",
      name: "About Naresh",
      region: "entry",
      x: -42.0,
      y: 10.0,
      r: 1.05,
      z: 0.1,
      labelPos: "left",
      kicker: "Background & Aspirations",
      sum: "Data Science undergraduate, machine learning developer, and computational thinker.",
      body: "I am an undergraduate student in Data Science at FAST-NUCES Karachi. My focus spans applied machine learning, time-series environmental forecasting, road safety risk prediction, and fullstack interactive data applications.",
      cap: "Naresh Kumar · Biography",
      photo: "/profile.png",
      role: "Undergraduate Researcher",
      duration: "2025 → Present",
      impact: "Developed open-source projects across handwritten digit recognition, environmental forecasting, and road safety risk prediction.",
      skills: [
        ["Machine Learning Architecture", "core"],
        ["Empirical Research", "core"],
        ["Data Storytelling", "core"],
        ["FAST-NUCES Karachi", "core"]
      ]
    },

    /* ── SPOKE 3: DOWN-LEFT → LET'S CONNECT ── */
    {
      id: "contacto",
      name: "Let's Connect",
      region: "entry",
      x: -40.0,
      y: -6.0,
      r: 1.0,
      z: -0.1,
      labelPos: "left",
      kicker: "Open for Opportunities",
      sum: "Get in touch for internships, data science research, and software collaborations.",
      links: [
        ["Send an Email", "mailto:wdnaresh@gmail.com"],
        ["LinkedIn Profile", "https://www.linkedin.com/in/naresh-kumar-ds"],
        ["GitHub Profile", "https://github.com/Naresh-Kumar17"]
      ],
      cap: "Contact & Collaboration",
      role: "Open for Work",
      duration: "Immediate Availability",
      skills: [["Collaborative Research", "core"], ["Open Source", "core"]]
    },

    /* ── SPOKE 4: UP-RIGHT → RESUME ── */
    {
      id: "resume_hub",
      name: "Resume",
      region: "ai",
      x: 6.0,
      y: 28.0,
      r: 1.45,
      z: 0.15,
      labelPos: "top",
      kicker: "Curriculum Vitae",
      links: [
        ["Preview / Download PDF", "/resume.pdf"]
      ],
      sum: "Official Curriculum Vitae of Naresh Kumar — BS Data Science at FAST-NUCES Karachi.",
      body: "Curriculum Vitae overview covering academic degree at FAST-NUCES Karachi (BS Data Science 2025–2029), technical competencies (Python ML, C++, Web Dev, AWS Amplify), and key projects with quantitative validation.",
      cap: "Curriculum Vitae & Qualifications",
      role: "Data Scientist & ML Practitioner",
      duration: "2025 → 2029",
      impact: "Developed predictive classifiers, time-series forecasting models, and 60 FPS interactive visual engines.",
      skills: [
        ["Machine Learning Models", "core"],
        ["Data Science Pipelines", "core"],
        ["C++ & Systems", "core"],
        ["AWS Amplify Hosting", "core"]
      ]
    },

    /* ── SPOKE 5: DOWN-RIGHT → PROJECTS (MAIN PROJECT HUB) ── */
    {
      id: "growth",
      name: "Projects",
      region: "growth",
      x: 14.0,
      y: -10.0,
      r: 1.75,
      z: 0.1,
      labelPos: "bottom",
      kicker: "Portfolio Showcase",
      links: [
        ["GitHub Repositories", "https://github.com/Naresh-Kumar17"]
      ],
      sum: "Engineered projects categorized into Web Development, Machine Learning, and Data Science.",
      body: "Unified showcase of projects spanning applied machine learning classifiers, environmental time-series forecasting, automated data quality platforms, and high-performance interactive 3D web applications.",
      role: "Data Scientist & Software Developer",
      duration: "2024 → ongoing",
      impact: "Delivering end-to-end data systems and interactive 3D computing interfaces.",
      skills: [
        ["Machine Learning Models", "core"],
        ["Data Science & Forecasting", "core"],
        ["Interactive Web Applications", "core"]
      ]
    },

    /* ── PROJECT SPOKE 1: STRAIGHT RIGHT → WEB DEVELOPMENT ── */
    {
      id: "web_category",
      name: "Web Development",
      region: "web",
      x: 38.0,
      y: -4.0,
      r: 1.35,
      z: 0.15,
      labelPos: "top",
      kicker: "Project Category 01",
      links: [
        ["Interactive 3D Cosmos", "https://github.com/Naresh-Kumar17/portoflio_naresh"]
      ],
      sum: "High-performance interactive web computing, 3D math projection engines, and cloud hosting.",
      body: "Modern web applications architected with React 19, TypeScript, HTML5 Canvas 2D math engines, and AWS Amplify CI/CD hosting.",
      cap: "Web Development Projects",
      role: "Web & Frontend Architect",
      duration: "2026 · Active",
      skills: [["React 19", "core"], ["TypeScript", "core"], ["HTML5 Canvas", "core"], ["AWS Amplify", "core"]]
    },
    {
      id: "cosmos_portfolio",
      name: "3D Cosmos Portfolio",
      region: "web",
      x: 56.0,
      y: -4.0,
      r: 1.05,
      z: 0.2,
      labelPos: "right",
      kicker: "Featured Project · Web Development",
      sum: "Custom mathematical 3D constellation cosmos engine built with React 19, TypeScript, and HTML5 Canvas.",
      body: "Designed and developed this portfolio to showcase machine learning research, data science pipelines, and software projects. Implemented a custom 3D perspective projection engine on HTML5 Canvas, Box-Muller Gaussian volumetric nebula haze, travelling photon bezier curves, and smooth camera physics.",
      cap: "Interactive 3D Cosmos Portfolio",
      url: "https://github.com/Naresh-Kumar17/portoflio_naresh",
      urlLabel: "View GitHub Repository ↗",
      role: "Frontend & Canvas Architect",
      duration: "2026 · Active",
      skills: [
        ["React 19 & TypeScript", "core"],
        ["HTML5 Canvas 2D Engine", "core"],
        ["3D Perspective Geometry", "core"],
        ["AWS Amplify Hosting", "core"]
      ]
    },

    /* ── PROJECT SPOKE 2: DOWN-RIGHT → MACHINE LEARNING ── */
    {
      id: "ml_category",
      name: "Machine Learning",
      region: "ai",
      x: 32.0,
      y: -24.0,
      r: 1.35,
      z: 0.15,
      labelPos: "right",
      kicker: "Project Category 02",
      links: [
        ["SVM Handwritten Digits", "https://github.com/Naresh-Kumar17/svm-handwritten-digits"],
        ["Road Accident Severity", "https://github.com/Naresh-Kumar17/Road-Accident-Severity"]
      ],
      sum: "Supervised classifiers, margin maximization, kernel optimization, and class-imbalanced risk estimation.",
      body: "Applied ML systems evaluating non-linear decision boundaries, ROC metrics, and SMOTE resampling techniques.",
      cap: "Machine Learning Projects",
      role: "ML Practitioner",
      duration: "2025 · Completed",
      skills: [["Support Vector Machines", "core"], ["SMOTE Resampling", "core"], ["Scikit-Learn", "core"]]
    },
    {
      id: "svm_digits",
      name: "SVM Digit Recognition",
      region: "ai",
      x: 48.0,
      y: -19.5,
      r: 1.0,
      z: 0.2,
      labelPos: "right",
      kicker: "Machine Learning Project",
      sum: "Support Vector Machine classifier for handwritten digit recognition with kernel optimization and ROC diagnostics.",
      body: "Trained and evaluated SVM models with RBF and polynomial kernels, tuning C and gamma regularization parameters to optimize digit boundary separation.",
      cap: "SVM Handwritten Digits",
      url: "https://github.com/Naresh-Kumar17/svm-handwritten-digits",
      urlLabel: "View on GitHub ↗",
      role: "Lead Developer",
      duration: "2025 · Completed",
      skills: [["Python", "core"], ["scikit-learn", "core"], ["SVM Kernels", "core"], ["Matplotlib", "core"]]
    },
    {
      id: "accident_severity",
      name: "Road Accident Risk",
      region: "ai",
      x: 48.0,
      y: -28.5,
      r: 1.0,
      z: 0.2,
      labelPos: "right",
      kicker: "Machine Learning Project",
      sum: "Risk prediction pipeline predicting traffic collision injury severity with SMOTE class rebalancing.",
      body: "Tackled severe class imbalance using SMOTE and feature engineering across environmental and geometric conditions to maximize recall on critical incidents.",
      cap: "Road Accident Severity",
      url: "https://github.com/Naresh-Kumar17/Road-Accident-Severity",
      urlLabel: "View on GitHub ↗",
      role: "Lead Developer",
      duration: "2025 · Completed",
      skills: [["Python", "core"], ["pandas", "core"], ["SMOTE", "core"], ["Risk Classification", "core"]]
    },

    /* ── PROJECT SPOKE 3: STRAIGHT DOWN → DATA SCIENCE ── */
    {
      id: "ds_category",
      name: "Data Science",
      region: "data",
      x: 14.0,
      y: -28.0,
      r: 1.35,
      z: 0.15,
      labelPos: "bottom",
      kicker: "Project Category 03",
      links: [
        ["Dataset Doctor", "https://github.com/Naresh-Kumar17/Dataset-Doctor"],
        ["Air Quality Forecasting", "https://github.com/Naresh-Kumar17/Air_Quality_Forcasating-"]
      ],
      sum: "Time-series forecasting, leak-free ML remediation, trend decomposition, and automated quality platforms.",
      body: "Data science workflows analyzing particulate matter, meteorological variables, and leak-free remediation algorithms.",
      cap: "Data Science Projects",
      role: "Data Scientist",
      duration: "2024–2026 · Active",
      skills: [["Time-Series Forecasting", "core"], ["pandas", "core"], ["Statistical Modeling", "core"], ["Leak-Free ML", "core"]]
    },
    {
      id: "dataset_doctor",
      name: "Dataset Doctor",
      region: "data",
      x: 4.0,
      y: -41.0,
      r: 1.15,
      z: 0.25,
      labelPos: "bottom",
      kicker: "ML Reliability & Remediation Platform",
      sum: "The Data-to-Model Quality, ML Reliability & Leak-Free Remediation Platform with train-only 5-fold CV benchmarks and 117 passing tests.",
      body: "Upload raw tabular data, uncover silent data traps (target leaks, sentinels, impossible boundaries, class imbalance), and benchmark candidate repairs with 5-fold cross-validation strictly on training data. Enforces the non-negotiable invariant: Split first, lock test partition immediately with zero leakage, and export standalone reproduce.py scripts. Validated with 117 passing pytest tests (Gate 8 PASS) and live on Render.",
      cap: "Dataset Doctor Platform",
      url: "https://github.com/Naresh-Kumar17/Dataset-Doctor",
      urlLabel: "View on GitHub ↗",
      links: [
        ["Live App on Render", "https://dataset-doctor-8c7b.onrender.com/"],
        ["GitHub Repository", "https://github.com/Naresh-Kumar17/Dataset-Doctor"]
      ],
      role: "Architect & Lead Creator",
      duration: "2026 · Live on Render",
      skills: [
        ["Python 3.11+", "core"],
        ["FastAPI & Uvicorn", "core"],
        ["scikit-learn", "core"],
        ["imbalanced-learn", "core"],
        ["Zero Leakage", "core"],
        ["117 Tests Passing", "core"]
      ]
    },
    {
      id: "air_quality",
      name: "Air Quality Forecasting",
      region: "data",
      x: 24.0,
      y: -41.0,
      r: 1.0,
      z: 0.25,
      labelPos: "bottom",
      kicker: "Data Science Project",
      sum: "Time-series forecasting model analyzing particulate matter and meteorological trends to forecast AQI episodes.",
      body: "Developed an end-to-end framework handling temporal gaps, seasonal decomposition (STL), and lagged rolling features for air quality predictions.",
      cap: "Air Quality Forecasting",
      url: "https://github.com/Naresh-Kumar17/Air_Quality_Forcasating-",
      urlLabel: "View on GitHub ↗",
      role: "Lead Researcher",
      duration: "2025 · Completed",
      skills: [["Python", "core"], ["pandas", "core"], ["Time-Series", "core"], ["Predictive Modeling", "core"]]
    }
  ],
  E: [
    /* ── Naresh spokes (5 edges to 5 surrounding nodes) ── */
    ["naresh", "skills_hub"],
    ["naresh", "about_me"],
    ["naresh", "contacto"],
    ["naresh", "resume_hub"],
    ["naresh", "growth"],

    /* ── Projects spokes (3 edges to 3 category nodes) ── */
    ["growth", "web_category"],
    ["growth", "ml_category"],
    ["growth", "ds_category"],

    /* ── Web category branch ── */
    ["web_category", "cosmos_portfolio"],

    /* ── Machine Learning category branch ── */
    ["ml_category", "svm_digits"],
    ["ml_category", "accident_severity"],

    /* ── Data Science category branch ── */
    ["ds_category", "dataset_doctor"],
    ["ds_category", "air_quality"]
  ]
};

const COLOR: Record<string, string> = {
  entry: '#9B8FFF',     // Iris Lavender / Naresh
  skills: '#00B0CD',    // Cyan / Skills
  growth: '#FFAA00',    // Amber Gold / Projects
  ai: '#E84FD0',        // Neural Magenta / ML
  data: '#22C55E',      // Emerald Green / Data Science
  web: '#38BDF8'        // Sky Blue / Web Development
};

const TRACE_NODE = 'air_quality';
const TRACE_PROJECT = projects.find(({ id }) => id === 'air-quality-forecasting')!;
const TRACE_PATH = ['growth', 'ds_category', TRACE_NODE];
const NODE_LAYOUT_KEY = 'cosmos-node-layout-v1';
const PROJECT_NODES: Record<string, string> = {
  'svm-handwritten-digits': 'svm_digits',
  'road-accident-severity': 'accident_severity',
  'air-quality-forecasting': TRACE_NODE,
  'dataset-doctor': 'dataset_doctor',
  'cosmos-portfolio': 'cosmos_portfolio',
};

const RLAB: Record<string, string> = {
  entry: 'Naresh',
  skills: 'Skills',
  growth: 'Projects',
  ai: 'Machine Learning',
  data: 'Data Science',
  web: 'Web Development'
};

const REGION_TO_HUB: Record<string, string> = {
  entry: 'naresh',
  skills: 'skills_hub',
  growth: 'growth',
  ai: 'ml_category',
  data: 'ds_category',
  web: 'web_category'
};

const CATEGORY_MAP: Record<string, string[]> = {
  growth: ['web_category', 'ml_category', 'ds_category'],
  web_category: ['cosmos_portfolio'],
  ml_category: ['svm_digits', 'accident_severity'],
  ds_category: ['dataset_doctor', 'air_quality'],
  naresh: ['skills_hub', 'about_me', 'contacto', 'resume_hub', 'growth'],
};

const PARENT_MAP: Record<string, string> = {
  web_category: 'growth',
  ml_category: 'growth',
  ds_category: 'growth',
  cosmos_portfolio: 'web_category',
  svm_digits: 'ml_category',
  accident_severity: 'ml_category',
  dataset_doctor: 'ds_category',
  air_quality: 'ds_category',
  skills_hub: 'naresh',
  resume_hub: 'naresh',
  about_me: 'naresh',
  contacto: 'naresh',
  growth: 'naresh',
};

class CelestialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private chordGain: GainNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private isMuted: boolean = false;
  private isRunning: boolean = false;

  start() {
    if (this.isRunning) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, now);
      this.masterGain.gain.exponentialRampToValueAtTime(this.isMuted ? 0.0001 : 0.28, now + 1.5);
      this.masterGain.connect(this.ctx.destination);

      // Low pass filter with subtle resonance
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(320, now);
      this.filter.Q.setValueAtTime(2.5, now);
      this.filter.connect(this.masterGain);

      // LFO slowly sweeps filter cutoff (cosmic breathing effect)
      this.lfo = this.ctx.createOscillator();
      this.lfoGain = this.ctx.createGain();
      this.lfo.frequency.setValueAtTime(0.12, now);
      this.lfoGain.gain.setValueAtTime(120, now);
      this.lfo.connect(this.lfoGain);
      this.lfoGain.connect(this.filter.frequency);
      this.lfo.start(now);

      // Drone Oscillators (warm interstellar fundamental)
      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.setValueAtTime(0.32, now);
      this.droneGain.connect(this.filter);

      // Oscillator 1: 55Hz (A1) sawtooth
      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = 'sawtooth';
      this.droneOsc1.frequency.setValueAtTime(55, now);
      this.droneOsc1.connect(this.droneGain);
      this.droneOsc1.start(now);

      // Oscillator 2: 110.3Hz slightly detuned triangle for chorusing
      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = 'triangle';
      this.droneOsc2.frequency.setValueAtTime(110.3, now);
      this.droneOsc2.connect(this.droneGain);
      this.droneOsc2.start(now);

      // Chord bus
      this.chordGain = this.ctx.createGain();
      this.chordGain.gain.setValueAtTime(0.2, now);
      this.chordGain.connect(this.filter);

      this.isRunning = true;
    } catch (e) {
      console.warn('AudioContext failed:', e);
    }
  }

  playChordForStep(stepIndex: number) {
    if (!this.ctx || !this.chordGain || this.isMuted) return;
    try {
      const chords = [
        [220.00, 261.63, 329.63, 392.00], // Am7 (Stop 1: Origin)
        [174.61, 220.00, 261.63, 349.23], // Fmaj7 (Stop 2: Dataset Doctor)
        [146.83, 220.00, 261.63, 329.63], // Dm9 (Stop 3: ML)
        [196.00, 246.94, 293.66, 392.00], // Gadd9 (Stop 4: Air Quality)
        [261.63, 329.63, 392.00, 523.25], // Cmaj7 (Stop 5: 3D Cosmos)
        [164.81, 246.94, 329.63, 392.00], // Em7 (Stop 6: Resume)
      ];
      const notes = chords[stepIndex % chords.length];
      const now = this.ctx.currentTime;

      notes.forEach((freq, i) => {
        if (!this.ctx || !this.chordGain) return;
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.1 / notes.length, now + 1.2);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 9.5);

        osc.connect(noteGain);
        noteGain.connect(this.chordGain);

        osc.start(now);
        osc.stop(now + 9.8);
      });
    } catch (_) {}
  }

  playChime(pitchMultiplier: number = 1.0) {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const baseFreq = 523.25 * pitchMultiplier;
      const freqs = [baseFreq, baseFreq * 1.5, baseFreq * 2.0, baseFreq * 2.25];

      freqs.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const noteTime = now + idx * 0.08;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, noteTime);

        g.gain.setValueAtTime(0.0001, noteTime);
        g.gain.exponentialRampToValueAtTime(0.09, noteTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, noteTime + 1.8);

        osc.connect(g);
        g.connect(this.masterGain);

        osc.start(noteTime);
        osc.stop(noteTime + 1.9);
      });
    } catch (_) {}
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        if (this.isMuted) {
          this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        } else {
          this.masterGain.gain.exponentialRampToValueAtTime(0.28, now + 0.4);
        }
      } catch (_) {}
    }
    return this.isMuted;
  }

  stop() {
    if (!this.isRunning) return;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      } catch (_) {}
    }
    setTimeout(() => {
      try {
        if (this.lfo) this.lfo.stop();
        if (this.droneOsc1) this.droneOsc1.stop();
        if (this.droneOsc2) this.droneOsc2.stop();
        if (this.ctx && this.ctx.state !== 'closed') {
          this.ctx.close();
        }
      } catch (_) {}
      this.isRunning = false;
      this.ctx = null;
    }, 900);
  }
}

export interface SuperpowerCosmosProps {
  onSwitchToList?: () => void;
}

export function SuperpowerCosmos({}: SuperpowerCosmosProps = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const N = NARESH_DB.N.map(node => ({ ...node }));
    const customLayout: Record<string, WorldPoint> = {};
    try {
      const stored = JSON.parse(localStorage.getItem(NODE_LAYOUT_KEY) ?? '{}');
      for (const node of N) {
        const point = stored?.[node.id];
        if (Number.isFinite(point?.x) && Number.isFinite(point?.y) && Number.isFinite(point?.z)) {
          const { x, y, z } = point as WorldPoint;
          customLayout[node.id] = { x, y, z };
          Object.assign(node, customLayout[node.id]);
        }
      }
    } catch {
      // Storage may be unavailable. The map still supports rearrangement for this visit.
    }
    const E = NARESH_DB.E;
    const idIndex: Record<string, number> = Object.fromEntries(N.map((n: any, i: number) => [n.id, i]));
    const byId: Record<string, any> = Object.fromEntries(N.map((n: any) => [n.id, n]));

    const childrenIdx: Record<number, number[]> = {};
    N.forEach((n: any, i: number) => {
      const hubId = REGION_TO_HUB[n.region];
      const hubIdx = hubId ? idIndex[hubId] : undefined;
      if (hubIdx !== undefined && i !== hubIdx) {
        (childrenIdx[hubIdx] = childrenIdx[hubIdx] || []).push(i);
      }
    });

    const c = root.querySelector('#c') as HTMLCanvasElement;
    const ctx = c.getContext('2d')!;
    const mini = root.querySelector('#mini') as HTMLCanvasElement;
    const minilbl = root.querySelector('#minilbl') as HTMLElement | null;
    const mctx = mini.getContext('2d')!;
    const tip = root.querySelector('#tip') as HTMLDivElement;
    const galleryBackdrop = root.querySelector('#gallery-backdrop') as HTMLElement;
    const galleryEl = root.querySelector('#gallery') as HTMLElement;
    const pageEl = root.querySelector('#page') as HTMLDivElement;
    const docEl = root.querySelector('#doc') as HTMLDivElement;
    const tabsEl = root.querySelector('#tabs') as HTMLDivElement;
    const backBtn = root.querySelector('#back') as HTMLElement;
    const spacer = root.querySelector('#spacer') as HTMLElement;
    const topEl = root.querySelector('#pagetop') as HTMLElement;
    const resetOrbitBtn = root.querySelector('#reset-orbit') as HTMLElement;
    const resetLayoutBtn = root.querySelector<HTMLButtonElement>('#reset-layout')!;
    const zoomInBtn = root.querySelector('#zoom-in') as HTMLElement;
    const zoomOutBtn = root.querySelector('#zoom-out') as HTMLElement;
    const traceButton = root.querySelector<HTMLButtonElement>('.trace-node')!;
    const tracePreview = root.querySelector<HTMLElement>('.trace-preview')!;
    const traceOpen = tracePreview.querySelector('button')!;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const interaction = new AbortController();
    const { signal } = interaction;
    const filaments = E.map(([from, to], i) => {
      const start = byId[from], end = byId[to];
      const traceStep = TRACE_PATH.indexOf(to) - 1;
      return {
        ...createFilament(start, end, COLOR[start.region], COLOR[end.region], i * 1.73),
        a: idIndex[from], b: idIndex[to], score: 0,
        traceStep: traceStep >= 0 && TRACE_PATH[traceStep] === from ? traceStep : -1,
        pull: { x: 0, y: 0, z: 0 },
        pullVelocity: { x: 0, y: 0, z: 0 },
      };
    });
    const selectedFilaments = new Int16Array(5);
    const masks: FilamentOccluder[] = N.map(() => ({ x: 0, y: 0, depth: 1, radius: 0 }));
    const nodeLight = new Float32Array(N.length);
    const flashAt = new Float64Array(N.length).fill(-Infinity);

    function pulseNetwork(id: string, time: number) {
      const queue = [{ index: idIndex[id], depth: 0 }];
      const seen = new Set([idIndex[id]]);
      for (const { index, depth } of queue) {
        const at = time + depth * 0.28;
        flashAt[index] = at;
        if (depth === 3) continue;
        for (const edge of filaments) {
          const next = edge.a === index ? edge.b : edge.b === index ? edge.a : -1;
          if (next < 0 || seen.has(next)) continue;
          seen.add(next);
          queue.push({ index: next, depth: depth + 1 });
          if (id !== TRACE_NODE || edge.traceStep < 0) edge.pulse(at, N[index].id);
        }
      }
      if (id === TRACE_NODE) {
        for (const edge of filaments) {
          if (edge.traceStep >= 0) edge.pulse(time + edge.traceStep * 0.17, edge.start.id);
        }
      }
    }

    if (galleryBackdrop) {
      galleryBackdrop.onclick = (e) => {
        if (e.target === galleryBackdrop) {
          goHome();
        }
      };
    }

    if (resetOrbitBtn) {
      resetOrbitBtn.onclick = (e) => {
        e.stopPropagation();
        goHome();
      };
    }
    resetLayoutBtn.addEventListener('click', () => {
      N.forEach((node, index) => {
        const { x, y, z } = NARESH_DB.N[index];
        Object.assign(node, { x, y, z });
        delete customLayout[node.id];
      });
      saveLayout();
      goHome();
    }, { signal });
    if (zoomInBtn) {
      zoomInBtn.onclick = (e) => {
        e.stopPropagation();
        userInteracted = true;
        userZoom = Math.min(2.8, userZoom * 1.25);
      };
    }
    if (zoomOutBtn) {
      zoomOutBtn.onclick = (e) => {
        e.stopPropagation();
        userInteracted = true;
        userZoom = Math.max(0.6, userZoom * 0.8);
      };
    }
    
    let W = window.innerWidth, H = window.innerHeight;
    let quality = W <= 760 ? 1 : 2;
    let frameTime = 1 / 60, qualityTime = 0;
    let SC = 1, LBL = 1;

    // Origin center: Centered directly on Naresh at (0, 0)
    const cx0 = 6.0;
    const cy0 = -7.0;
    const orgR = 56.0;

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, quality === 2 ? 1.5 : quality === 1 ? 1.25 : 1);
      c.width = Math.round(W * ratio);
      c.height = Math.round(H * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const span = W <= 760 ? 1.6 : 2.15;
      SC = Math.min(W, H) / (orgR * span);
      LBL = W <= 760 ? 1.2 : 1;
    }
    window.addEventListener('resize', resize);
    resize();
// ── Particles, Stars, Haze & Quantum Clusters ──
    const stars = Array.from({ length: 560 }, () => ({
      x: Math.random(),
      y: Math.random(),
      b: Math.pow(Math.random(), 1.9),
      tw: Math.random() * 6.28,
    }));

    function gauss() {
      let u = 0, v = 0;
      while (!u) u = Math.random();
      while (!v) v = Math.random();
      return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }

    const haze: any[] = [];
    for (let i = 0; i < 1500; i++) {
      const e = E[(Math.random() * E.length) | 0];
      const a = idIndex[e[0]], b = idIndex[e[1]];
      const u = Math.random();
      haze.push({
        a: N[a], bNode: N[b], u,
        offsetX: gauss() * 0.5, offsetY: gauss() * 0.5,
        b: Math.pow(Math.random(), 2.4) * 0.6,
        ph: Math.random() * 6.283,
        sp: 0.2 + Math.random() * 0.5,
        sz: 0.5 + Math.random() * 1.1,
      });
    }

    // Attach clusters to nodes
    for (const n of N as any[]) {
      n.cl = [];
      const cnt = Math.round(18 + n.r * 18);
      for (let j = 0; j < cnt; j++) {
        const u = Math.random();
        n.cl.push({
          a: Math.random() * 6.283,
          rr: Math.sqrt(u) * (0.85 + Math.random() * 0.55),
          sz: 0.7 + Math.random() * 1.25,
          b: Math.pow(Math.random(), 1.5),
          ph: Math.random() * 6.283,
          sp: 0.4 + Math.random() * 0.8,
          jz: (Math.random() - 0.5) * 0.35,
        });
      }
    }

    // ── State Variables ──
    let mode: 'field' | 'page' | 'trans' = 'field';
    let P = 0, transDir = 1, playing = false;
    let camZoom = 1;
    let fieldSel: string | null = null;
    let focusSet = new Set<number>();
    let hoverId: string | null = null;
    let touchPreview = false;
    let openTime = -Infinity;
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, at: -Infinity, type: '' };
    let pointerActive = false;
    const attractor: WorldPoint = { x: 0, y: 0, z: 0 };
    let fieldStrength = 0;
    let traceLabel: DrawnLabelBox | undefined;
    let galMode: 'area' | 'node' | null = null;
    let galNode: string | null = null;

    let idlePhase = 0, curBr = 1, lastTs = 0;
    let fieldCX = 0.5, fieldCXt = 0.5;
    let userZoom = 1, viewRot = 0, viewTiltX = 0.18, userInteracted = false;

    // ── Camera Flight State & Audio Synthesizer ──
    let curCamX = cx0;
    let curCamY = cy0;
    let targetCamX = cx0;
    let targetCamY = cy0;
    let targetCamZoom = 1.0;

    const audioEngine = new CelestialAudioEngine();


    const sat = (v: number) => Math.max(0, Math.min(1, v));
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    let cy = 1, sy = 0, cp = 1, sp = 0;
    const cameraDistance = 140;
    const depthScale = 1.3;

    function proj(wx: number, wy: number, wz = 0, out: [number, number, number] = [0, 0, 0]) {
      const x = wx - curCamX, y = wy - curCamY, z = wz * depthScale;
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y1 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const persp = cameraDistance / Math.max(30, cameraDistance - z2);
      const scale = SC * curBr * Math.max(0.2, camZoom * userZoom * persp);
      out[0] = W * fieldCX + x1 * scale;
      out[1] = H / 2 - y1 * scale;
      out[2] = persp;
      return out;
    }

    const projection: [number, number, number] = [0, 0, 0];

    // Intersect a screen ray with the camera-facing plane through the reference point.
    function screenToWorld(reference: WorldPoint, x: number, y: number, out: WorldPoint) {
      const [sx, screenY, persp] = proj(reference.x, reference.y, reference.z, projection);
      const scale = SC * curBr * Math.max(0.2, camZoom * userZoom * persp);
      const dx = (x - sx) / scale;
      const dy = (screenY - y) / scale;
      const dz = -dy * sp;
      out.x = reference.x + dx * cy + dz * sy;
      out.y = reference.y + dy * cp;
      out.z = reference.z + (-dx * sy + dz * cy) / depthScale;
      return scale;
    }

    function projectPointer(end: WorldPoint, out: WorldPoint, velocity: WorldPoint, dragDecay: number) {
      const scale = screenToWorld(end, pointer.x, pointer.y, out);
      const vx = pointer.vx * dragDecay / scale;
      const vy = -pointer.vy * dragDecay / scale;
      velocity.x = vx * cy - vy * sp * sy;
      velocity.y = vy * cp;
      velocity.z = (-vx * sy - vy * sp * cy) / depthScale;
    }

    function trackPointer(e: PointerEvent) {
      const now = performance.now() / 1000;
      const elapsed = Math.max(0.008, now - pointer.at);
      const response = 1 - Math.exp(-elapsed * 24);
      const vx = pointerActive ? (e.clientX - pointer.x) / elapsed : 0;
      const vy = pointerActive ? (e.clientY - pointer.y) / elapsed : 0;
      pointer.vx = lerp(pointer.vx, Math.max(-2400, Math.min(2400, vx)), response);
      pointer.vy = lerp(pointer.vy, Math.max(-2400, Math.min(2400, vy)), response);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.at = now;
      pointer.type = e.pointerType;
      pointerActive = true;
    }

    // ── Interaction: Pointer, Drag, Click ──
    let isDragging = false, dragStartX = 0, dragStartY = 0;
    let startRot = 0, startTilt = 0;
    let activePointer: number | null = null;
    let didDrag = false;
    let dragNode: (typeof N)[number] | undefined;
    const dragOrigin: WorldPoint = { x: 0, y: 0, z: 0 };
    let grabOffsetX = 0, grabOffsetY = 0;

    function saveLayout() {
      try {
        if (Object.keys(customLayout).length) localStorage.setItem(NODE_LAYOUT_KEY, JSON.stringify(customLayout));
        else localStorage.removeItem(NODE_LAYOUT_KEY);
      } catch {
        // Keep this visit's layout when storage is unavailable.
      }
    }

    function finishDrag(save: boolean) {
      if (dragNode && didDrag) {
        if (save) {
          const { id, x, y, z } = dragNode;
          customLayout[id] = { x, y, z };
          saveLayout();
        } else {
          Object.assign(dragNode, dragOrigin);
        }
      }
      dragNode = undefined;
      activePointer = null;
      isDragging = false;
    }

    c.style.cursor = 'grab';

    c.addEventListener('pointerdown', (e: PointerEvent) => {
      if (activePointer !== null || e.button !== 0) return;
      activePointer = e.pointerId;
      isDragging = true;
      didDrag = false;
      dragNode = mode === 'field' && !galMode ? hitNode(e.clientX, e.clientY, true) : undefined;
      if (dragNode) {
        const { x, y, z } = dragNode;
        Object.assign(dragOrigin, { x, y, z });
        const [sx, sy] = proj(x, y, z, projection);
        grabOffsetX = sx - e.clientX;
        grabOffsetY = sy - e.clientY;
      }
      clearHover();
      c.style.cursor = 'grabbing';
      if (e.pointerType === 'touch' && mode === 'field' && !galMode) trackPointer(e);
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      startRot = viewRot;
      startTilt = viewTiltX;
      userInteracted = true;
      try {
        c.setPointerCapture(e.pointerId);
      } catch {}
    }, { signal });

    window.addEventListener('pointermove', (e: PointerEvent) => {
      if (isDragging) {
        if (activePointer !== e.pointerId) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (!didDrag && Math.hypot(dx, dy) < 8) return;
        didDrag = true;
        touchPreview = false;
        pointerActive = false;
        if (dragNode) {
          screenToWorld(
            dragOrigin,
            Math.max(24, Math.min(W - 24, e.clientX + grabOffsetX)),
            Math.max(24, Math.min(H - 24, e.clientY + grabOffsetY)),
            dragNode,
          );
        } else {
          viewRot = startRot + dx / W * 2.5;
          viewTiltX = Math.max(-0.6, Math.min(0.6, startTilt + dy / H * 1.8));
        }
        return;
      }

      if (e.pointerType === 'touch' || e.target !== c || mode !== 'field' || galMode) {
        clearHover();
        return;
      }
      trackPointer(e);
    }, { signal });

    function clearHover() {
      pointerActive = false;
      pointer.vx = pointer.vy = 0;
      hoverId = null;
      hideTip();
      if (!isDragging) c.style.cursor = 'grab';
    }

    c.addEventListener('pointerleave', clearHover, { signal });
    window.addEventListener('blur', () => {
      finishDrag(false);
      clearHover();
    }, { signal });

    window.addEventListener('pointerup', (e: PointerEvent) => {
      if (activePointer !== e.pointerId) return;
      finishDrag(true);
      c.style.cursor = 'grab';
      if (e.pointerType === 'touch' && !didDrag && pointerActive) trackPointer(e);
      const dist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (!didDrag && dist < 8) {
        handleCanvasClick(e.clientX, e.clientY, e.pointerType === 'touch');
      }
    }, { signal });

    function cancelDrag(e: PointerEvent) {
      if (activePointer !== e.pointerId) return;
      finishDrag(false);
      clearHover();
    }
    c.addEventListener('pointercancel', cancelDrag, { signal });
    c.addEventListener('lostpointercapture', cancelDrag, { signal });

    c.addEventListener('wheel', (e: WheelEvent) => {
      e.preventDefault();
      userInteracted = true;
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      userZoom = Math.max(0.6, Math.min(2.8, userZoom * delta));
    }, { passive: false, signal });

    function hitNode(x: number, y: number, direct = false) {
      if (!direct && traceLabel && x >= traceLabel.x1 && x <= traceLabel.x2 && y >= traceLabel.y1 && y <= traceLabel.y2) {
        return byId[TRACE_NODE];
      }
      let closest: (typeof N)[number] | undefined;
      let best = Infinity;
      for (const node of N) {
        const [sx, sy, depth] = proj(node.x, node.y, node.z);
        const distance = Math.hypot(x - sx, y - sy);
        const radius = direct ? Math.max(14, node.r * 18 * camZoom * userZoom * depth) : Math.max(32, node.r * 22 * userZoom);
        if (distance <= radius && distance < best) {
          closest = node;
          best = distance;
        }
      }
      return closest;
    }

    function handleCanvasClick(clientX: number, clientY: number, touch: boolean) {
      if (mode !== 'field') return;
      const node = hitNode(clientX, clientY);
      touchPreview = touch && node?.id === TRACE_NODE;
      if (touchPreview) {
        userInteracted = true;
        return;
      }
      if (node) setFieldFocus(node.id);
      else if (galMode) goHome();
    }

    function activateTrace() {
      if (mode === 'field' && !galMode) {
        userInteracted = true;
        setFieldFocus(TRACE_NODE);
      }
    }
    traceButton.addEventListener('click', activateTrace, { signal });
    traceOpen.addEventListener('click', activateTrace, { signal });


    function showTip(n: any, x: number, y: number) {
      const col = COLOR[n.region];
      tip.querySelector('.nm')!.innerHTML =
        '<span class="tdot" style="background:' + col + ';box-shadow:0 0 8px ' + col + '"></span>' + n.name;
      tip.querySelector('.kc')!.textContent = n.kicker || '';
      let cta = 'EXPLORE · click to inspect →';
      if (n.id === 'skills_hub') cta = 'SKILLS · click to view case study →';
      else if (n.id === 'resume_hub') cta = 'RESUME · click to preview & download PDF →';
      tip.querySelector('.go')!.textContent = cta;
      tip.style.borderColor = col;
      tip.style.opacity = '1';
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    }

    function hideTip() {
      tip.style.opacity = '0';
    }

    function setFieldFocus(rawId: string, showGallery = true) {
      const targetId = REGION_TO_HUB[rawId] || rawId;
      const n = byId[targetId];
      if (!n) return;
      const keyboardTrace = document.activeElement === traceButton;
      const previewAction = document.activeElement === traceOpen;
      clearHover();
      touchPreview = false;
      openTime = targetId === TRACE_NODE && !reducedMotion.matches ? performance.now() / 1000 : -Infinity;

      if (!reducedMotion.matches) pulseNetwork(targetId, performance.now() / 1000);
      fieldSel = targetId;
      const i = idIndex[targetId];
      if (i === undefined) return;

      targetCamX = n.x;
      targetCamY = n.y;
      targetCamZoom = 1.15;

      const children = CATEGORY_MAP[targetId] || [];
      const childrenIndices = children.map((cId: string) => idIndex[cId]).filter((idx: number | undefined) => idx !== undefined);

      focusSet = new Set([i, ...childrenIndices]);
      galMode = showGallery ? (children.length > 0 ? 'area' : 'node') : null;
      galNode = showGallery ? targetId : null;

      setTabsOn();
      renderGallery();
      if (showGallery && targetId === TRACE_NODE && (keyboardTrace || previewAction)) {
        galleryEl.querySelector<HTMLElement>('#gallery-close-btn')?.focus({ preventScroll: true });
      }
    }

    function goHome() {
      mode = 'field';
      P = 0;
      playing = false;
      const restoreTrace = galNode === TRACE_NODE && galleryEl.contains(document.activeElement);
      clearHover();
      touchPreview = false;
      openTime = -Infinity;
      fieldSel = null;
      focusSet = new Set();
      galMode = null;
      galNode = null;
      userZoom = 1;
      viewRot = 0;
      idlePhase = 0;
      viewTiltX = 0;
      userInteracted = false;
      fieldCX = fieldCXt = 0.5;
      targetCamX = cx0;
      targetCamY = cy0;
      targetCamZoom = 1.0;
      setTabsOn();
      renderGallery();
      if (restoreTrace) {
        traceButton.hidden = false;
        traceButton.focus({ preventScroll: true });
      }
    }

    // Editorial page mode disabled in favor of dedicated /skills and /resume pages

    function returnHome() {
      hoverId = null;
      hideTip();
      if (mode !== 'field') {
        mode = 'trans';
        transDir = -1;
        playing = true;
      }
      goHome();
    }

    backBtn.onclick = returnHome;
    if (spacer) spacer.onclick = returnHome;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        returnHome();
      } 
    };
    window.addEventListener('keydown', handleKeyDown);

    const handleCosmosFocus = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && byId[detail]) {
        hoverId = null;
        hideTip();
        userInteracted = true;
        setFieldFocus(detail);
      }
    };
    window.addEventListener('cosmos-focus', handleCosmosFocus);

    // ── Build Category Tabs ──
    const COSMOS_TABS = [
      { id: 'naresh', label: 'NARESH', col: '#9B8FFF', action: () => setFieldFocus('naresh') },
      { id: 'skills', label: 'SKILLS', col: '#00B0CD', action: () => setFieldFocus('skills_hub') },
      { id: 'projects', label: 'PROJECTS', col: '#FFAA00', action: () => setFieldFocus('growth') },
      { id: 'resume', label: 'RESUME', col: '#E84FD0', action: () => setFieldFocus('resume_hub') },
    ];

    function buildTabs() {
      tabsEl.innerHTML = '';
      COSMOS_TABS.forEach((tab) => {
        const d = document.createElement('button');
        d.className = 't' + (tab.id === 'naresh' ? ' on' : '');
        d.type = 'button';
        d.dataset.tabId = tab.id;
        d.dataset.col = tab.col;
        d.innerHTML = '<i style="background:' + tab.col + ';box-shadow:0 0 8px ' + tab.col + '"></i>' + tab.label;
        d.onclick = (e) => {
          e.stopPropagation();
          if (mode !== 'field') {
            mode = 'field';
            playing = false;
            P = 0;
            pageEl.style.opacity = '0';
            pageEl.style.display = 'none';
            pageEl.style.pointerEvents = 'none';
            docEl.innerHTML = '';
          }
          hoverId = null;
          hideTip();
          userInteracted = true;
          tab.action();
        };
        tabsEl.appendChild(d);
      });
      setTabsOn();
    }
    buildTabs();

    function setTabsOn() {
      tabsEl.querySelectorAll('.t').forEach((t: any) => {
        const id = t.dataset.tabId;
        const col = t.dataset.col || '#FAFAF7';
        const isProjectActive = (fieldSel === 'growth' || fieldSel === 'ml_category' || fieldSel === 'ds_category' || fieldSel === 'web_category' || fieldSel === 'svm_digits' || fieldSel === 'accident_severity' || fieldSel === 'air_quality' || fieldSel === 'dataset_doctor' || fieldSel === 'cosmos_portfolio');
        const isSkillsActive = fieldSel === 'skills_hub';
        const isNareshActive = !fieldSel || fieldSel === 'naresh' || fieldSel === 'about_me' || fieldSel === 'contacto';

        const isResumeActive = fieldSel === 'resume_hub';
        const isOn = (id === 'naresh' && isNareshActive) ||
                     (id === 'projects' && isProjectActive) ||
                     (id === 'skills' && isSkillsActive) ||
                     (id === 'resume' && isResumeActive);

        t.classList.toggle('on', isOn);
        t.style.background = isOn ? col : 'rgba(14, 12, 24, 0.75)';
        t.style.color = isOn ? '#06070D' : 'rgba(255, 255, 255, 0.85)';
        t.style.borderColor = isOn ? col : 'rgba(255, 255, 255, 0.22)';
        t.style.fontWeight = isOn ? '700' : '500';
      });
    }

    // ── Side Gallery Drawer (#gallery) ──
    function renderGallery() {
      if (!galMode || !galNode || mode === 'page') {
        galleryBackdrop?.classList.remove('show');
        galleryEl.classList.remove('show');
        galleryEl.innerHTML = '';
        return;
      }
      const n = byId[galNode];
      if (!n) return;

      const acc = n.id === 'resume_hub' ? '#E84FD0' : (COLOR[n.region] || '#9B8FFF');
      galleryEl.style.setProperty('--cc', acc);
      galleryBackdrop?.classList.add('show');
      galleryEl.classList.add('show');

      const parentId = PARENT_MAP[n.id];
      const backLabel = parentId && byId[parentId] ? `Back to ${byId[parentId].name}` : 'Return to Map';

      let actionButtons = '';
      if (n.id === 'skills_hub') {
        actionButtons = `
          <a href="/skills" class="genter" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;margin:16px 0 10px;width:100%;text-align:center;background:#00B0CD;color:#06070D;font-weight:700;">
            📖 Open Full Skills Documentation Page →
          </a>
        `;
      } else if (n.id === 'resume_hub') {
        actionButtons = `
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin:18px 0 10px;">
            <a href="/resume.pdf" download="Naresh_Kumar_Resume.pdf" class="genter" style="flex:1;min-width:160px;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;background:#E84FD0;color:#06070D;font-weight:700;padding:12px 18px;border-radius:12px;box-shadow:0 0 20px rgba(232,79,208,0.45);cursor:pointer;font-size:13.5px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Download PDF</span>
            </a>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" class="genter" style="flex:1;min-width:160px;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;background:rgba(232,79,208,0.14);border:1.5px solid #E84FD0;color:#FAFAF7;font-weight:600;padding:12px 18px;border-radius:12px;cursor:pointer;font-size:13.5px;transition:all 0.2s ease;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>Preview PDF ↗</span>
            </a>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-family:var(--mono);font-size:11px;">
            <span style="color:var(--ink3);">Official 1-Page Document · Naresh_Kumar_Resume.pdf</span>
            <span style="color:#E84FD0;font-weight:600;">Opens preview in new tab ↗</span>
          </div>
        `;
      } else if (n.id === 'contacto') {
        actionButtons = `
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 10px;">
            <a href="mailto:wdnaresh@gmail.com" class="genter" style="flex:1;min-width:140px;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;background:#06D6C4;color:#06070D;font-weight:700;padding:12px 18px;border-radius:12px;box-shadow:0 0 20px rgba(6,214,196,0.35);cursor:pointer;font-size:13.5px;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <span>Email Me</span>
            </a>
            <a href="https://github.com/Naresh-Kumar17" target="_blank" rel="noopener noreferrer" class="genter" style="flex:1;min-width:140px;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;background:rgba(255,255,255,0.06);border:1.5px solid rgba(255,255,255,0.22);color:#FAFAF7;font-weight:600;padding:12px 18px;border-radius:12px;cursor:pointer;font-size:13.5px;transition:all 0.2s ease;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
              <span>GitHub ↗</span>
            </a>
            <a href="https://www.linkedin.com/in/naresh-kumar-ds" target="_blank" rel="noopener noreferrer" class="genter" style="flex:1;min-width:140px;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;background:rgba(0,176,205,0.12);border:1.5px solid #00B0CD;color:#FAFAF7;font-weight:600;padding:12px 18px;border-radius:12px;cursor:pointer;font-size:13.5px;transition:all 0.2s ease;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              <span>LinkedIn ↗</span>
            </a>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-family:var(--mono);font-size:11px;">
            <span style="color:var(--ink3);">Direct Channels · wdnaresh@gmail.com</span>
            <span style="color:#06D6C4;font-weight:600;">Immediate Availability</span>
          </div>
        `;
      } else if (n.url) {
        actionButtons = `
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 8px;">
            <a href="${n.url}" target="_blank" rel="noopener noreferrer" class="genter" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;width:100%;">
              ${n.urlLabel || 'View on GitHub ↗'}
            </a>
          </div>
        `;
      }

      // Specialized In-Page Case Study for Skills Hub & Naresh
      let customDossierHTML = '';
      if (n.id === 'skills_hub') {
        customDossierHTML = `
          <div style="margin:16px 0 10px;display:flex;flex-direction:column;gap:12px;">
            <div style="padding:14px;border-radius:10px;background:rgba(0,176,205,0.06);border:1px solid rgba(0,176,205,0.3);">
              <div style="font-family:var(--mono);font-size:11px;font-weight:700;color:#00B0CD;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px;">
                01 · Python with Machine Learning Libraries
              </div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--ink2);margin:0 0 8px;">
                Supervised classification, SVM kernel margin optimization, train-only 5-fold cross-validation, and class-imbalanced risk estimation.
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">scikit-learn</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">pandas</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">NumPy</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">SMOTE</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">FastAPI</span>
              </div>
            </div>

            <div style="padding:14px;border-radius:10px;background:rgba(155,143,255,0.06);border:1px solid rgba(155,143,255,0.3);">
              <div style="font-family:var(--mono);font-size:11px;font-weight:700;color:#9B8FFF;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px;">
                02 · C++ & Systems Programming
              </div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--ink2);margin:0 0 8px;">
                Memory hierarchy optimization, deterministic RAII lifecycles, and modular OOP software architectures at FAST-NUCES Karachi.
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">C++20</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">Data Structures</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">Algorithms</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">Complexity</span>
              </div>
            </div>

            <div style="padding:14px;border-radius:10px;background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.3);">
              <div style="font-family:var(--mono);font-size:11px;font-weight:700;color:#38BDF8;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px;">
                03 · Web Development & Visual Computing
              </div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--ink2);margin:0 0 8px;">
                Mathematical 3D perspective projection engines on HTML5 Canvas 2D, React 19, strict TypeScript, and continuous cloud delivery.
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">React 19</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">TypeScript</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">HTML5 Canvas</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">AWS Amplify</span>
              </div>
            </div>
          </div>
        `;
      } else if (n.id === 'about_me' || n.id === 'naresh') {
        customDossierHTML = `
          <div style="margin:16px 0 12px;display:flex;align-items:center;gap:16px;padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.12);">
            <img src="/profile.png" alt="Naresh Kumar" style="width:68px;height:68px;border-radius:50%;object-fit:cover;border:2px solid ${acc};box-shadow:0 0 14px ${acc}66;" />
            <div>
              <div style="font-weight:700;font-size:15px;color:var(--ink);">Naresh Kumar</div>
              <div style="font-size:12px;color:${acc};font-family:var(--mono);margin-top:2px;">BS Data Science · FAST-NUCES Karachi</div>
              <div style="font-size:11px;color:var(--ink3);margin-top:2px;">2025 – 2029</div>
            </div>
          </div>
        `;
      } else if (n.id === 'resume_hub') {
        customDossierHTML = `
          <div style="margin:16px 0 12px;display:flex;flex-direction:column;gap:12px;">
            <div style="padding:14px;border-radius:10px;background:rgba(232,79,208,0.06);border:1px solid rgba(232,79,208,0.28);">
              <div style="font-family:var(--mono);font-size:11px;font-weight:700;color:#E84FD0;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px;">
                01 · Academic Degree & Education
              </div>
              <div style="font-size:13.5px;font-weight:600;color:var(--ink);margin-bottom:2px;">
                Bachelor of Science in Data Science
              </div>
              <div style="font-size:12px;color:var(--ink2);margin-bottom:6px;font-family:var(--mono);">
                FAST-NUCES Karachi · 2025 – 2029 (Expected)
              </div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--ink2);margin:0;">
                Rigorous coursework in Data Structures, Algorithms (C++), Probability & Statistics, Linear Algebra, and Machine Learning Foundations.
              </p>
            </div>

            <div style="padding:14px;border-radius:10px;background:rgba(0,176,205,0.06);border:1px solid rgba(0,176,205,0.28);">
              <div style="font-family:var(--mono);font-size:11px;font-weight:700;color:#00B0CD;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px;">
                02 · Technical Competencies & Specializations
              </div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--ink2);margin:0 0 8px;">
                Supervised classification, margin-maximizing SVMs, leak-free data remediation, environmental forecasting, and interactive 3D web systems.
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:5px;">
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">scikit-learn</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">pandas</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">NumPy</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">C++20</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">React 19 & TypeScript</span>
                <span style="font-family:var(--mono);font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.06);color:var(--ink3);">AWS Amplify</span>
              </div>
            </div>

            <div style="padding:14px;border-radius:10px;background:rgba(255,170,0,0.06);border:1px solid rgba(255,170,0,0.28);">
              <div style="font-family:var(--mono);font-size:11px;font-weight:700;color:#FFAA00;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:6px;">
                03 · Key Engineering Achievements
              </div>
              <p style="font-size:12.5px;line-height:1.55;color:var(--ink2);margin:0;">
                Engineered Dataset Doctor for automated ML data validation; built handwritten digit classification engines; developed real-time 60 FPS perspective canvas experiences.
              </p>
            </div>
          </div>
        `;
      } else if (n.id === 'contacto') {
        customDossierHTML = `
          <div style="margin:16px 0 12px;display:flex;flex-direction:column;gap:12px;">
            <a href="mailto:wdnaresh@gmail.com" style="text-decoration:none;display:block;padding:14px;border-radius:10px;background:rgba(6,214,196,0.06);border:1px solid rgba(6,214,196,0.28);transition:all 0.2s ease;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <span style="font-family:var(--mono);font-size:11px;font-weight:700;color:#06D6C4;text-transform:uppercase;letter-spacing:0.1em;">
                  01 · Direct Email Inquiries
                </span>
                <span style="font-family:var(--mono);font-size:10.5px;color:#06D6C4;font-weight:600;">Send Email ↗</span>
              </div>
              <div style="font-size:14px;font-weight:600;color:var(--ink);margin-bottom:3px;font-family:var(--mono);">
                wdnaresh@gmail.com
              </div>
              <p style="font-size:12.5px;line-height:1.5;color:var(--ink2);margin:0;">
                Reach out directly for internships, collaborative machine learning research, and software engineering opportunities.
              </p>
            </a>

            <a href="https://github.com/Naresh-Kumar17" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:block;padding:14px;border-radius:10px;background:rgba(155,143,255,0.06);border:1px solid rgba(155,143,255,0.28);transition:all 0.2s ease;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <span style="font-family:var(--mono);font-size:11px;font-weight:700;color:#9B8FFF;text-transform:uppercase;letter-spacing:0.1em;">
                  02 · GitHub Code & Research Repositories
                </span>
                <span style="font-family:var(--mono);font-size:10.5px;color:#9B8FFF;font-weight:600;">Visit GitHub ↗</span>
              </div>
              <div style="font-size:14px;font-weight:600;color:var(--ink);margin-bottom:3px;font-family:var(--mono);">
                github.com/Naresh-Kumar17
              </div>
              <p style="font-size:12.5px;line-height:1.5;color:var(--ink2);margin:0;">
                Review complete open-source codebases for Dataset Doctor, SVM handwritten digit classification, and 60 FPS visual engines.
              </p>
            </a>

            <a href="https://www.linkedin.com/in/naresh-kumar-ds" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:block;padding:14px;border-radius:10px;background:rgba(0,176,205,0.06);border:1px solid rgba(0,176,205,0.28);transition:all 0.2s ease;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <span style="font-family:var(--mono);font-size:11px;font-weight:700;color:#00B0CD;text-transform:uppercase;letter-spacing:0.1em;">
                  03 · Professional Network & Research
                </span>
                <span style="font-family:var(--mono);font-size:10.5px;color:#00B0CD;font-weight:600;">Connect ↗</span>
              </div>
              <div style="font-size:14px;font-weight:600;color:var(--ink);margin-bottom:3px;font-family:var(--mono);">
                linkedin.com/in/naresh-kumar-ds
              </div>
              <p style="font-size:12.5px;line-height:1.5;color:var(--ink2);margin:0;">
                Connect for academic discussions, engineering updates, and collaborative research in predictive machine learning.
              </p>
            </a>
          </div>
        `;
      }

      const skillsHTML = n.skills && n.skills.length > 0 && n.id !== 'skills_hub'
        ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 6px;">
            ${n.skills.map(([s]: any) => `<span style="font-family:var(--mono);font-size:10.5px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.16);color:var(--ink2);">${s}</span>`).join('')}
          </div>
        `
        : '';

      const items: any[] = CATEGORY_MAP[n.id]
        ? CATEGORY_MAP[n.id].map((id: string) => byId[id]).filter(Boolean)
        : [];

      let sectionLabel = 'Connected Knowledge Nodes';
      if (n.id === 'growth') sectionLabel = 'Project Categories';
      else if (n.id === 'ml_category') sectionLabel = 'Machine Learning Projects';
      else if (n.id === 'ds_category') sectionLabel = 'Data Science Projects';
      else if (n.id === 'web_category') sectionLabel = 'Web Development Projects';
      else if (n.id === 'resume_hub') sectionLabel = 'Curriculum Vitae';

      const cardsHTML = items.map((m: any) => `
        <div class="gcard" data-go="${m.id}" style="--cc:${COLOR[m.region]}" title="${m.name}">
          <span class="gdot" style="background:${COLOR[m.region]};box-shadow:0 0 6px ${COLOR[m.region]}"></span>
          <div class="gcc">
            <span class="gcn">${m.name}</span>
            <span class="gcs">${m.kicker || RLAB[m.region]}</span>
          </div>
          <span class="gco">→</span>
        </div>
      `).join('');

      galleryEl.innerHTML = `
        <div class="ghead" style="display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <button class="gback" data-back="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              ${backLabel}
            </button>
            <span class="gchip" style="background:${acc}22;color:${acc};border:1px solid ${acc}55;">
              ${n.kicker || RLAB[n.region]}
            </span>
          </div>
          <button id="gallery-close-btn" class="gclose" type="button" aria-label="Close" title="Return to Cosmos (Esc)">✕</button>
        </div>

        <div class="gname">${n.name}</div>
        <div class="gdesc">${n.sum || n.body || ''}</div>
        ${customDossierHTML}
        ${actionButtons}
        ${n.id === 'growth' ? `
          <details class="project-browser">
            <summary>Browse Projects</summary>
            <label>
              <span>Category</span>
              <select>
                <option value="all">All projects</option>
                <option value="data-science">Data Science</option>
                <option value="machine-learning">Machine Learning</option>
                <option value="web">Web Development</option>
              </select>
            </label>
            <ul aria-label="Projects"></ul>
          </details>
        ` : ''}
        ${skillsHTML}
        ${items.length > 0 ? `<div class="gcaplab">${sectionLabel} (${items.length})</div><div class="gcards-grid">${cardsHTML}</div>` : ''}
      `;

      const closeBtn = galleryEl.querySelector('#gallery-close-btn') as HTMLElement | null;
      if (closeBtn) {
        closeBtn.onclick = () => goHome();
      }

      galleryEl.querySelectorAll('[data-go]').forEach((card: any) => {
        card.onclick = () => {
          const target = card.dataset.go;
          setFieldFocus(target);
        };
      });
      galleryEl.querySelectorAll('[data-back]').forEach((btn: any) => {
        btn.onclick = () => {
          if (parentId && byId[parentId]) {
            setFieldFocus(parentId);
          } else {
            goHome();
          }
        };
      });

      const browser = galleryEl.querySelector('.project-browser');
      if (browser) {
        const list = browser.querySelector('ul')!;
        const filter = browser.querySelector('select')!;
        const rows = projects.map(project => {
          const item = document.createElement('li');
          const link = document.createElement('a');
          const path = '/projects/' + encodeURIComponent(project.id);
          link.href = path;
          link.textContent = project.title;
          link.onclick = event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            navigate(path);
          };
          item.append(link);
          const nodeId = PROJECT_NODES[project.id];
          if (nodeId && byId[nodeId]) {
            const locate = document.createElement('button');
            locate.type = 'button';
            locate.textContent = 'Show on map';
            locate.setAttribute('aria-label', 'Show ' + project.title + ' on map');
            locate.onclick = () => {
              setFieldFocus(nodeId, false);
              tabsEl.querySelector<HTMLButtonElement>('[data-tab-id="projects"]')?.focus({ preventScroll: true });
            };
            item.append(locate);
          }
          list.append(item);
          return { item, category: project.category };
        });
        filter.onchange = () => {
          for (const { item, category } of rows) {
            item.hidden = filter.value !== 'all' && category !== filter.value;
          }
        };
      }
    }

    // Full editorial overlay removed

    // ── Main Frame Animation Loop ──
    let animId: number;

    function frame(ts: number) {
      const t = (ts || 0) / 1000;
      const dt = Math.min(0.05, ((ts || 0) - lastTs) / 1000 || 0);
      lastTs = ts || 0;
      frameTime += (dt - frameTime) * (1 - Math.exp(-dt * 2));
      qualityTime += dt;
      if (qualityTime > 2.4) {
        qualityTime = 0;
        const ceiling = W <= 760 ? 1 : 2;
        const next = Math.min(ceiling, frameTime > 0.027 ? Math.max(0, quality - 1)
          : frameTime < 0.019 ? quality + 1 : quality);
        if (next !== quality) {
          quality = next;
          resize();
        }
      }

      if (playing) {
        P += (transDir * dt) / 0.85;
        if (P >= 1) {
          P = 1;
          playing = false;
          if (mode === 'trans' && transDir > 0) {
            mode = 'page';
            pageEl.style.opacity = '1';
            pageEl.style.pointerEvents = 'auto';
          }
        }
        if (P <= 0) {
          P = 0;
          playing = false;
          if (transDir < 0) {
            mode = 'field';
            docEl.innerHTML = '';
            pageEl.style.opacity = '0';
            pageEl.style.pointerEvents = 'none';
          }
        }
      }

      // Smooth camera flight towards target (orbit center or visitor star)
      const reduced = reducedMotion.matches;
      const flight = reduced ? 1 : 1 - Math.exp(-dt * 2.8);
      curCamX = lerp(curCamX, targetCamX, flight);
      curCamY = lerp(curCamY, targetCamY, flight);
      camZoom = lerp(camZoom, targetCamZoom, flight);

      // Keep automatic motion close to the visitor's chosen view.
      if (!isDragging && !galMode && !reduced) {
        idlePhase = (idlePhase + dt * (userInteracted ? 0.16 : 0.22)) % (Math.PI * 2);
      }
      const curRot = Math.sin(idlePhase) * 0.13;
      curBr = reduced ? 1 : 1 + Math.sin(t * 0.5) * 0.02;
      cy = Math.cos(curRot + viewRot);
      sy = Math.sin(curRot + viewRot);
      cp = Math.cos(viewTiltX);
      sp = Math.sin(viewTiltX);

      // Keep 3D cosmos centered and spacious (Option 1: Centered Immersive Glass Card)
      fieldCXt = 0.5;
      fieldCX += (fieldCXt - fieldCX) * 0.08;

      const eViz = mode === 'field' ? 0 : ease(P);
      const LITE = document.documentElement.dataset.theme === 'light';
      const traceAvailable = mode === 'field' && !galMode;
      const keyboardTrace = traceAvailable && document.activeElement === traceButton;
      traceButton.hidden = !traceAvailable;
      if (pointerActive && pointer.type !== 'touch' && traceAvailable) {
        const node = hitNode(pointer.x, pointer.y);
        if (hoverId !== (node?.id ?? null)) {
          hoverId = node?.id ?? null;
          c.style.cursor = node ? 'pointer' : 'grab';
        }
        if (node && node.id !== TRACE_NODE && !keyboardTrace && !touchPreview) {
          if (tip.dataset.node !== node.id || tip.style.opacity !== '1') {
            showTip(node, pointer.x, pointer.y);
            tip.dataset.node = node.id;
          } else {
            tip.style.left = pointer.x + 'px';
            tip.style.top = pointer.y + 'px';
          }
        } else {
          hideTip();
        }
      }
      const traceFocused = traceAvailable && (keyboardTrace || touchPreview || hoverId === TRACE_NODE);
      const opening = !reduced && t - openTime < 0.58;
      galleryBackdrop.classList.toggle('trace-opening', opening);
      const traceNode = byId[TRACE_NODE];
      const [traceX, traceY, traceDepth] = proj(traceNode.x, traceNode.y, traceNode.z);
      const traceRadius = Math.max(4, traceNode.r * 18 * camZoom * userZoom * traceDepth);
      traceButton.style.transform = `translate(${traceX - traceRadius}px, ${traceY - traceRadius}px)`;
      traceButton.style.width = traceButton.style.height = 2 * traceRadius + 'px';
      tracePreview.hidden = !traceFocused;
      traceOpen.hidden = !touchPreview;

      const hovered = traceFocused ? TRACE_NODE : traceAvailable ? hoverId : null;
      if (pointer.type === 'touch' && !isDragging && t - pointer.at > 0.44) pointerActive = false;
      const dragDecay = Math.exp(-Math.max(0, t - pointer.at) * 8);
      const speed = sat(Math.hypot(pointer.vx, pointer.vy) * dragDecay / 1500);
      const canCapture = pointerActive && traceAvailable && !reduced && !hovered &&
        (!isDragging || pointer.type === 'touch' && !didDrag);
      const touch = pointer.type === 'touch';
      const radius = (touch ? 47 : Math.max(78, Math.min(120, Math.min(W, H) * 0.13))) + 20 * speed;
      const capacity = touch ? 1 : quality + 3;
      let selectedCount = 0;
      for (let i = 0; i < filaments.length; i++) {
        const edge = filaments[i];
        edge.updateAnchors();
        edge.score = canCapture ? edge.proximity(pointer.x, pointer.y, proj, t, radius) : 0;
        if (edge.score <= 0.025) continue;
        let slot = Math.min(selectedCount, capacity - 1);
        if (selectedCount === capacity && edge.score <= filaments[selectedFilaments[slot]].score) continue;
        while (slot > 0 && edge.score > filaments[selectedFilaments[slot - 1]].score) {
          selectedFilaments[slot] = selectedFilaments[slot - 1];
          slot--;
        }
        selectedFilaments[slot] = i;
        selectedCount = Math.min(selectedCount + 1, capacity);
      }
      const first = selectedCount > 0 ? selectedFilaments[0] : -1;
      for (let i = 0; i < filaments.length; i++) {
        const edge = filaments[i];
        let captured = false;
        for (let slot = 0; slot < selectedCount; slot++) captured ||= selectedFilaments[slot] === i;
        const related = edge.start.id === hovered || edge.end.id === hovered ||
          hovered === TRACE_NODE && edge.traceStep >= 0;
        const highlighted = focusSet.has(edge.a) || focusSet.has(edge.b) || galNode === TRACE_NODE && edge.traceStep >= 0;
        if (captured) projectPointer(edge.end, edge.pull, edge.pullVelocity, dragDecay);
        const focus = related ? 1 : hovered ? -0.32 : highlighted ? 0.55 : 0;
        if (edge.advance(
          dt, t, captured ? edge.pull : undefined, speed, sat(edge.score), focus, related, reduced,
          captured ? edge.pullVelocity : undefined,
        )) {
          flashAt[edge.b] = t;
          for (const neighbor of filaments) {
            if (neighbor !== edge && (neighbor.a === edge.b || neighbor.b === edge.b)) {
              neighbor.pulse(t + 0.05, edge.end.id);
            }
          }
        }
      }

      const fieldCenter = first >= 0 ? filaments[first].pull : hovered ? byId[hovered] : undefined;
      if (fieldCenter && !reduced) {
        const follow = fieldStrength < 0.015 ? 1 : 1 - Math.exp(-dt * 13);
        attractor.x = lerp(attractor.x, fieldCenter.x, follow);
        attractor.y = lerp(attractor.y, fieldCenter.y, follow);
        attractor.z = lerp(attractor.z, fieldCenter.z, follow);
      }
      const fieldTarget = first >= 0 ? 0.29 + speed * 0.53 : hovered && !reduced ? 0.34 : 0;
      fieldStrength = reduced ? 0 : lerp(fieldStrength, fieldTarget, 1 - Math.exp(-dt * 8));
      const ambientTime = reduced ? 0 : t;

      // 1. Background fill
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = LITE ? '#EFE7D4' : '#100E1A';
      ctx.fillRect(0, 0, W, H);

      // 2. Stars field
      ctx.globalCompositeOperation = LITE ? 'source-over' : 'lighter';
      const bgA = curRot * 0.0105, cb = Math.cos(bgA), sb = Math.sin(bgA);
      for (const s of stars) {
        const a = (0.16 + s.b * 0.74) * (0.55 + 0.45 * Math.sin(ambientTime * 0.6 + s.tw)) * (1 - eViz * 0.4);
        const sz = s.b > 0.55 ? 2.2 : (s.b > 0.25 ? 1.5 : 1);
        const dx = s.x - 0.5, dy = s.y - 0.5;
        const rx = dx * cb - dy * sb + 0.5, ry = dx * sb + dy * cb + 0.5;
        ctx.fillStyle = LITE ? `rgba(58,64,84,${a})` : `rgba(216,224,244,${Math.min(1, a * 1.15)})`;
        ctx.fillRect(rx * W, ry * H, sz, sz);
      }

      // 3. Volumetric Nebula Haze
      if (eViz < 0.98) {
        const stride = quality === 0 ? 2 : 1;
        for (let i = 0; i < haze.length; i += stride) {
          const p = haze[i];
          const x = lerp(p.a.x, p.bNode.x, p.u) + p.offsetX;
          const y = lerp(p.a.y, p.bNode.y, p.u) + p.offsetY;
          const z = lerp(p.a.z, p.bNode.z, p.u);
          let displacement = 0;
          if (fieldStrength > 0.01) {
            const distance = Math.hypot(attractor.x - x, attractor.y - y, attractor.z - z);
            displacement = sat(1 - distance / 10) ** 2 * fieldStrength * 0.39;
          }
          const pr = displacement ? proj(
            lerp(x, attractor.x, displacement),
            lerp(y, attractor.y, displacement),
            lerp(z, attractor.z, displacement), projection,
          ) : proj(x, y, z, projection);
          const X = pr[0], Y = pr[1];
          const tw = 0.6 + 0.4 * Math.sin(ambientTime * p.sp + p.ph);
          const a = (0.04 + p.b * 0.35) * tw * (1 - eViz);
          if (a <= 0.005) continue;
          ctx.fillStyle = LITE ? `rgba(70,75,95,${a * 0.7})` : `rgba(155,143,255,${a})`;
          ctx.beginPath();
          ctx.arc(X, Y, Math.max(0.5, p.sz * 2.2 * pr[2]), 0, 6.283);
          ctx.fill();
        }
      }

      // Paint opaque cores first so filaments in front can cross them and rear samples are masked.
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = LITE ? '#FAF7EE' : '#100E1A';
      for (let i = 0; i < N.length; i++) {
        const n = N[i];
        const mask = masks[i];
        const [x, y, depth] = proj(n.x, n.y, n.z, projection);
        mask.x = x;
        mask.y = y;
        mask.depth = depth;
        mask.radius = Math.max(4, n.r * 18 * camZoom * userZoom * depth);
        ctx.beginPath();
        ctx.arc(x, y, mask.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.globalCompositeOperation = LITE ? 'source-over' : 'lighter';
      for (const edge of filaments) {
        edge.draw(ctx, proj, masks, t, quality, LITE, reduced, 1 - eViz * 0.76);
      }
      ctx.restore();

      // 5. Draw Nodes & Labels with dynamic collision avoidance
      const HUB_IDS = new Set(Object.values(REGION_TO_HUB));
      const drawnLabels: DrawnLabelBox[] = [];
      for (let i = 0; i < N.length; i++) {
        const n = N[i] as any;
        const { x: sx, y: sy, radius: R } = masks[i];
        const col = COLOR[n.region];
        const isHover = hoverId === n.id || (n.id === TRACE_NODE && traceFocused);
        const isSel = fieldSel === n.id;
        const isFocus = focusSet.has(i);
        const alpha = isFocus || isHover || isSel ? 1.0 : (focusSet.size ? 0.35 : 0.85);

        const A = col.match(/\w\w/g)!.map((h) => parseInt(h, 16));

        const flash = !reduced && t >= flashAt[i] ? sat(1 - (t - flashAt[i]) / 0.56) : 0;
        nodeLight[i] = lerp(nodeLight[i], Math.max(flash, isHover ? 0.75 : 0), reduced ? 1 : 1 - Math.exp(-dt * 12));
        const charge = nodeLight[i];

        // Draw quantum particle cluster around node
        for (const p of n.cl) {
          const rad = p.rr * R * (reduced ? 1 : 1 - charge * 0.13);
          const x = sx + Math.cos(p.a) * rad;
          const y = sy + Math.sin(p.a) * rad * 0.92;
          const tw = 0.62 + 0.38 * Math.sin(ambientTime * p.sp + p.ph);
          const a = (0.05 + p.b * 0.55) * tw * alpha * (1 + charge * 0.19);
          ctx.fillStyle = `rgba(${A[0]},${A[1]},${A[2]},${a})`;
          ctx.beginPath();
          ctx.arc(x, y, p.sz, 0, 6.283);
          ctx.fill();
        }

        // Draw node center & outer halo ring
        ctx.globalCompositeOperation = 'source-over';
        ctx.beginPath();
        ctx.arc(sx, sy, R, 0, 6.283);
        ctx.lineWidth = isSel || isHover ? 2.5 : 1.5;
        ctx.strokeStyle = col;
        ctx.stroke();

        if (charge > 0.025) {
          ctx.save();
          ctx.globalAlpha = charge * 0.29;
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.arc(sx, sy, R + 2 + (1 - charge) * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Glowing center dot
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(3, R * 0.28), 0, 6.283);
        ctx.fillStyle = col;
        ctx.fill();

        // Node Label with dynamic collision avoidance (never overlaps)
        const isHub = HUB_IDS.has(n.id);
        const isCategoryFocused = fieldSel && fieldSel !== 'naresh';
        const shouldShowLabel =
          isHub ||
          isHover ||
          isSel ||
          (isCategoryFocused && isFocus) ||
          userZoom >= 1.5;

        if (shouldShowLabel) {
          ctx.save();
          const fontSize = isHub
            ? Math.max(11, Math.round(12.5 * LBL))
            : Math.max(9, Math.round(10 * LBL));
          ctx.font = `${isHub || isSel ? '700' : '500'} ${fontSize}px "Martian Mono", monospace`;

          const labelText = isHub ? n.name.toUpperCase() : n.name;
          const textMetrics = ctx.measureText(labelText);
          const textW = textMetrics.width;
          const textH = fontSize;
          const padX = 6, padY = 3.5;

          const preferredPos = (n as any).labelPos || (n.x < -2 ? 'left' : 'right');
          const candidatePositions = [preferredPos, 'top', 'bottom', 'right', 'left'];

          let chosenBox = { boxX: 0, boxY: 0, textX: 0, textY: 0, align: 'left' as CanvasTextAlign };
          let foundNonOverlapping = false;

          for (const pos of candidatePositions) {
            let bX = 0, bY = 0, tX = 0, tY = 0, al: CanvasTextAlign = 'left';
            if (pos === 'top') {
              bX = sx - textW / 2 - padX;
              bY = sy - R - textH - padY * 2 - 6;
              tX = sx;
              tY = sy - R - textH / 2 - padY - 6;
              al = 'center';
            } else if (pos === 'bottom') {
              bX = sx - textW / 2 - padX;
              bY = sy + R + 6;
              tX = sx;
              tY = sy + R + 6 + textH / 2 + padY;
              al = 'center';
            } else if (pos === 'left') {
              bX = sx - R - 8 - textW - padX * 2;
              bY = sy - textH / 2 - padY;
              tX = sx - R - 8 - padX;
              tY = sy;
              al = 'right';
            } else {
              bX = sx + R + 8 - padX;
              bY = sy - textH / 2 - padY;
              tX = sx + R + 8;
              tY = sy;
              al = 'left';
            }

            const candidateRect = {
              id: n.id,
              x1: bX,
              y1: bY,
              x2: bX + textW + padX * 2,
              y2: bY + textH + padY * 2,
            };

            const collides = drawnLabels.some((prev: DrawnLabelBox) =>
              !(candidateRect.x2 + 4 < prev.x1 ||
                candidateRect.x1 - 4 > prev.x2 ||
                candidateRect.y2 + 4 < prev.y1 ||
                candidateRect.y1 - 4 > prev.y2)
            );

            if (!collides) {
              chosenBox = { boxX: bX, boxY: bY, textX: tX, textY: tY, align: al };
              drawnLabels.push(candidateRect);
              foundNonOverlapping = true;
              break;
            }
          }

          if (!foundNonOverlapping) {
            const bX = sx + R + 8 - padX;
            const bY = sy - textH / 2 - padY + (drawnLabels.length % 2 === 0 ? 14 : -14);
            const tX = sx + R + 8;
            const tY = bY + padY + textH / 2;
            chosenBox = { boxX: bX, boxY: bY, textX: tX, textY: tY, align: 'left' };
            drawnLabels.push({ id: n.id, x1: bX, y1: bY, x2: bX + textW + padX * 2, y2: bY + textH + padY * 2 });
          }

          const { boxX, boxY, textX, textY, align } = chosenBox;

          // Frosted background pill for high contrast and zero clutter
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = LITE ? 'rgba(239, 231, 212, 0.92)' : 'rgba(12, 10, 20, 0.88)';
          ctx.strokeStyle = isSel || isHover ? col : (LITE ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.16)');
          ctx.lineWidth = isSel || isHover ? 1.5 : 0.8;

          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(boxX, boxY, textW + padX * 2, textH + padY * 2, 4);
          } else {
            ctx.rect(boxX, boxY, textW + padX * 2, textH + padY * 2);
          }
          ctx.fill();
          ctx.stroke();

          // High contrast label text
          ctx.fillStyle = isSel || isHover
            ? col
            : (isHub ? (LITE ? '#0A0A0A' : '#FAFAF7') : (LITE ? '#333333' : '#C4C8D8'));
          ctx.textAlign = align;
          ctx.textBaseline = 'middle';
          ctx.fillText(labelText, textX, textY);
          ctx.restore();
        }
      }

      traceLabel = drawnLabels.find(({ id }) => id === TRACE_NODE);
      if (traceFocused) {
        const width = tracePreview.offsetWidth;
        const height = tracePreview.offsetHeight;
        const right = Math.max(traceX + traceRadius, traceLabel?.x2 ?? traceX) + 12;
        const left = Math.min(traceX - traceRadius, traceLabel?.x1 ?? traceX) - width - 12;
        const below = Math.max(traceY + traceRadius, traceLabel?.y2 ?? traceY) + 10;
        const above = Math.min(traceY - traceRadius, traceLabel?.y1 ?? traceY) - height - 10;
        const bottom = H - height - 60;
        const fitsAside = right + width <= W - 12 || left >= 12;
        const x = right + width <= W - 12 ? right : left >= 12 ? left : traceX - width / 2;
        const y = fitsAside ? traceY - height * 0.3 : below <= bottom ? below : above;
        tracePreview.style.transform = `translate(${Math.max(12, Math.min(W - width - 12, x))}px, ${Math.max(60, Math.min(bottom, y))}px)`;
      }

      // 6. Draw Minimap Radar (#mini)
      drawMinimap(ambientTime);
      // ── DOM sync for #page, #gallery, #pagetop ──
      const isPage = (mode === 'trans' || mode === 'page');
      const pop = isPage ? sat((P - 0.25) / 0.55) : 0;
      pageEl.style.opacity = String(pop);
      pageEl.style.display = (isPage || pop > 0.01) ? 'block' : 'none';
      pageEl.style.pointerEvents = (isPage && P > 0.55) ? 'auto' : 'none';
      docEl.style.transform = 'translateY(' + ((1 - ease(sat((P - 0.3) / 0.7))) * 70) + 'px)';
      if (topEl) {
        const chO = isPage ? sat((P - 0.5) / 0.4) : 0;
        topEl.style.opacity = String(chO);
        topEl.style.pointerEvents = chO > 0.5 ? 'auto' : 'none';
      }
      const isGalActive = mode === 'field' && !!galMode;
      galleryEl.classList.toggle('show', isGalActive);
      galleryBackdrop?.classList.toggle('show', isGalActive);
      if (mini) {
        mini.style.opacity = isGalActive ? '0' : '1';
        mini.style.pointerEvents = isGalActive ? 'none' : 'auto';
      }
      if (minilbl) {
        minilbl.style.opacity = isGalActive ? '0' : '1';
        minilbl.style.pointerEvents = isGalActive ? 'none' : 'auto';
      }

  animId = requestAnimationFrame(frame);
    }

    function drawMinimap(t: number) {
      const MW = (mini.width = 204);
      const MH = (mini.height = 138);
      mctx.clearRect(0, 0, MW, MH);

      const cx = MW / 2, cy = MH / 2;
      const scale = Math.min(MW, MH) / (orgR * 2.8);

      // Minimap sweep radar angle
      const radarAng = (t * 1.5) % 6.283;
      mctx.strokeStyle = 'rgba(155,143,255,0.22)';
      mctx.lineWidth = 1;
      mctx.beginPath();
      mctx.moveTo(cx, cy);
      mctx.lineTo(cx + Math.cos(radarAng) * (MW / 2), cy + Math.sin(radarAng) * (MH / 2));
      mctx.stroke();

      // Nodes on minimap
      for (const n of N as any[]) {
        const nx = cx + (n.x - curCamX) * scale;
        const ny = cy - (n.y - curCamY) * scale;
        mctx.fillStyle = COLOR[n.region];
        mctx.beginPath();
        mctx.arc(nx, ny, n.r * 2.2, 0, 6.283);
        mctx.fill();
      }

      // Camera indicator dot
      mctx.fillStyle = '#CFFF04';
      mctx.beginPath();
      mctx.arc(cx, cy, 3, 0, 6.283);
      mctx.fill();
    }

    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      interaction.abort();
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('cosmos-focus', handleCosmosFocus);
      audioEngine.stop();
    };
  }, [navigate]);

  return (
    <div ref={containerRef} className="superpower-cosmos-wrapper">
      <canvas id="c" />
      <div id="vig" />
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="glassfx" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.014" numOctaves={2} seed={7} result="n" />
          <feGaussianBlur in="n" stdDeviation="0.6" result="ns" />
          <feDisplacementMap in="SourceGraphic" in2="ns" scale={22} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="2.2" />
        </filter>
      </svg>

      {/* ── Wordmark & Origin Branding ── */}
      <div id="wordmark">NARESH KUMAR</div>

      <div id="origenmark">
        <svg className="nuc" viewBox="0 0 40 40" fill="none">
          <circle cx="20" cy="20" r="12.5" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
          <ellipse cx="20" cy="20" rx="17" ry="6.4" stroke="rgba(207,255,4,.5)" strokeWidth="1">
            <animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="7s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="20" cy="20" rx="17" ry="6.4" stroke="rgba(0,176,205,.5)" strokeWidth="1">
            <animateTransform attributeName="transform" type="rotate" from="65 20 20" to="425 20 20" dur="9s" repeatCount="indefinite" />
          </ellipse>
          <circle cx="20" cy="20" r="3.2" fill="#CFFF04" />
        </svg>
        <span className="lbl"><b>THE ORIGIN</b><s>DATA SCIENCE · FAST-NUCES</s></span>
      </div>

      <button id="themebtn" aria-label="Switch between light and dark" onClick={toggleTheme}>
        <span className="ti">{theme === 'light' ? '☾' : '☀'}</span>
        <span className="tl">{theme === 'light' ? 'Dark' : 'Light'}</span>
      </button>

      

      {/* ── Category Filter Tabs ── */}
      <div id="tabs" />

      <button type="button" className="trace-node" aria-describedby="trace-finding" hidden>
        {TRACE_PROJECT.title}
      </button>
      <div className="trace-preview" aria-labelledby="trace-title" hidden>
        <strong id="trace-title">{TRACE_PROJECT.title}</strong>
        <p id="trace-finding">{TRACE_PROJECT.insights?.[1]}.</p>
        <button type="button" hidden>Open project</button>
      </div>

      {/* ── Minimap ── */}
      <div id="minilbl">SITE MAP · you are here</div>
      <canvas id="mini" />

      {/* ── Tooltip ── */}
      <div id="tip">
        <div className="nm" />
        <div className="kc" />
        <div className="go" />
      </div>

      {/* ── Immersive Centered Glass Modal (#gallery-backdrop > #gallery) ── */}
      <div id="gallery-backdrop" className="gallery-backdrop">
        <aside id="gallery" />
      </div>

      {/* ── Full Editorial Case Study Reader (#page / #doc) ── */}
      <div id="pagetop">
        <span className="num" id="chnum" />
        <span className="back" id="back">↖ Back to the map</span>
      </div>

      <div id="page">
        <div className="spacer" id="spacer">
          <span className="ret">↖ click here to return to the map</span>
        </div>
        <div className="doc" id="doc" />
      </div>

      {/* ── Interactive HUD Controls (Easy to Use) ── */}
      <div className="cosmos-hud">
        <div className="hud-hint">
          <span>Drag nodes to arrange</span>
          <span className="dot">·</span>
          <span>Drag space to orbit</span>
          <span className="dot">·</span>
          <span>Scroll to zoom</span>
          <span className="dot">·</span>
          <span>Click node to inspect</span>
        </div>
        <div className="hud-actions">
          <button id="reset-orbit" type="button" title="Center View" aria-label="Center View">
            ⟲ Center
          </button>
          <button id="reset-layout" type="button" title="Restore original node positions">
            Reset layout
          </button>
          <button id="zoom-in" type="button" title="Zoom In" aria-label="Zoom In">
            +
          </button>
          <button id="zoom-out" type="button" title="Zoom Out" aria-label="Zoom Out">
            −
          </button>
        </div>
      </div>
    </div>
  );
}
