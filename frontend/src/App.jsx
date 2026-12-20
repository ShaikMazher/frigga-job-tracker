import React, { useState, useEffect, useRef } from 'react';

const API_URL = 'http://localhost:5000/api/applications';
const STATUSES = ['All', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
const PIPELINE_STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

const RobotSVG = ({ isSitting, isSmiling, isWaving, isInteracting, scaleX = 1, rotY = 0, rotZ = 0 }) => {
  return (
    <span
      className={`robot-3d-stage ${isSitting ? 'is-sitting' : ''}`}
      style={{
        transform: isInteracting
          ? 'perspective(220px) scaleX(1) rotateY(0deg)'
          : `perspective(220px) scaleX(${scaleX}) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`
      }}
    >
      <svg width="48" height="54" viewBox="0 0 56 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="robotHeadGrad" x1="8" y1="4" x2="48" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8397A3"></stop>
            <stop offset="48%" stopColor="#586A74"></stop>
            <stop offset="100%" stopColor="#37454D"></stop>
          </linearGradient>
          <linearGradient id="robotBodyGrad" x1="18" y1="29" x2="38" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#768994"></stop>
            <stop offset="55%" stopColor="#52636D"></stop>
            <stop offset="100%" stopColor="#344149"></stop>
          </linearGradient>
          <linearGradient id="robotLimbGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#647882"></stop>
            <stop offset="100%" stopColor="#2E3A40"></stop>
          </linearGradient>
          <linearGradient id="robotLimbBackGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A5A63"></stop>
            <stop offset="100%" stopColor="#242E33"></stop>
          </linearGradient>
          <linearGradient id="robotScreenGrad" x1="12" y1="8" x2="44" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1A222A"></stop>
            <stop offset="100%" stopColor="#06090C"></stop>
          </linearGradient>
        </defs>
        <ellipse className="robot-shadow" cx="28" cy="59.5" rx="14" ry="3" fill="#0F172A" opacity="0.22"></ellipse>
        <g className="robot-leg-l">
          <rect x="20" y="42" width="6" height="12.5" rx="3" fill="url(#robotLimbBackGrad)"></rect>
          <rect x="19.5" y="52" width="9.5" height="5" rx="2.5" fill="#242E33"></rect>
        </g>
        <g className="robot-leg-r">
          <rect x="29" y="42" width="6.5" height="12.5" rx="3.2" fill="url(#robotLimbGrad)"></rect>
          <rect x="28.5" y="52" width="10" height="5.2" rx="2.6" fill="#37454D"></rect>
        </g>
        <g className="robot-body-sway">
          <g className={`robot-arm-l ${isWaving ? 'wave-hello' : ''}`}>
            <rect x="36" y="30" width="4.8" height="11.5" rx="2.4" fill="url(#robotLimbBackGrad)"></rect>
            <circle cx="38.4" cy="41.5" r="2.5" fill="#242E33"></circle>
          </g>
          <rect x="18" y="29" width="20" height="14.5" rx="5" fill="url(#robotBodyGrad)"></rect>
          <g className="robot-arm-r">
            <rect x="14.5" y="30" width="5" height="11.5" rx="2.5" fill="url(#robotLimbGrad)"></rect>
            <circle cx="17" cy="41.5" r="2.6" fill="#37454D"></circle>
          </g>
          <rect className="robot-ear" x="5" y="13" width="4.5" height="10.5" rx="1.8" fill="url(#robotLimbGrad)"></rect>
          <rect className="robot-ear" x="46.5" y="13" width="4.5" height="10.5" rx="1.8" fill="url(#robotLimbGrad)"></rect>
          <rect x="8.5" y="4" width="39" height="25.5" rx="7.5" fill="url(#robotHeadGrad)"></rect>
          <rect x="11" y="5.2" width="34" height="3.5" rx="1.75" fill="#A5B7C2" opacity="0.45"></rect>
          <rect x="12.5" y="8" width="31" height="17.5" rx="4.8" fill="url(#robotScreenGrad)" stroke="#2A353B" strokeWidth="0.8"></rect>
          <path d="M34.5 9.6C37.8 9.6 40.2 11.4 40.8 14.4" stroke="#64748B" strokeWidth="1.2" strokeLinecap="round" opacity="0.6"></path>

          {!isSmiling ? (
            <g className="robot-eyes-normal">
              <rect x="20.5" y="13.8" width="6" height="6" rx="0.8" fill="#F8FAFF"></rect>
              <rect x="29" y="13.8" width="6" height="6" rx="0.8" fill="#F8FAFF"></rect>
            </g>
          ) : (
            <g className="robot-eyes-smile">
              <path d="M20 16.5C21 14 25 14 26 16.5" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round"></path>
              <path d="M29 16.5C30 14 34 14 35 16.5" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round"></path>
              <path d="M23 20C25 22.5 30 22.5 32 20" stroke="#F8FAFF" strokeWidth="1.8" strokeLinecap="round"></path>
            </g>
          )}
        </g>
      </svg>
    </span>
  );
};

const App = () => {
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024);

  // Modal states
  const [isAppModalOpen, setAppModalOpen] = useState(false);
  const [isSpecModalOpen, setSpecModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);

  // Form states
  const [formData, setFormData] = useState({ company: '', role: '', status: 'Applied', deadline: '', notes: '' });
  const [formErrors, setFormErrors] = useState({});

  // Robot patrol states
  const [robotPos, setRobotPos] = useState({ x: 0, y: -38, scaleX: 1, rotY: 20, rotZ: 2, walkingRight: true });
  const [robotState, setRobotState] = useState({ isSitting: false, isSmiling: false, isWaving: false, isInteracting: false, clickStage: 0 });
  const [robotBubble, setRobotBubble] = useState({ visible: false, text: "HI! Bro What's up", showClickAgain: false });
  const [robotLiveBubble, setRobotLiveBubble] = useState(false);

  const statsBoxRef = useRef(null);
  const robotProgress = useRef(0.04);
  const robotLastFrame = useRef(performance.now());
  const robotLastTouch = useRef(performance.now());
  const robotHeadingToCorner = useRef(false);
  const robotSitTimers = useRef([]);

  const robotStateRef = useRef({ isSitting: false, isInteracting: false });
  useEffect(() => {
    robotStateRef.current = {
      isSitting: robotState.isSitting,
      isInteracting: robotState.isInteracting,
    };
  }, [robotState.isSitting, robotState.isInteracting]);

  // Fetch global counts + active backend filter
  const loadJobs = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const allRes = await fetch(API_URL);
      if (!allRes.ok) throw new Error('Failed to fetch applications');
      const allData = await allRes.json();
      const safeAll = Array.isArray(allData) ? allData : [];
      setAllJobs(safeAll);

      if (filter === 'All') {
        setJobs(safeAll);
      } else {
        const filteredRes = await fetch(`${API_URL}?status=${encodeURIComponent(filter)}`);
        if (!filteredRes.ok) throw new Error('Failed to filter applications');
        const filteredData = await filteredRes.json();
        setJobs(Array.isArray(filteredData) ? filteredData : []);
      }
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('northstar_theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    const handleResize = () => {
      if (window.innerWidth < 1024) setIsSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);

    const stepRobot = (now) => {
      const dt = Math.min(50, now - robotLastFrame.current);
      robotLastFrame.current = now;

   if (!robotStateRef.current.isInteracting && !robotStateRef.current.isSitting && statsBoxRef.current) {
        if (!robotHeadingToCorner.current && (now - robotLastTouch.current >= 30000)) {
          robotHeadingToCorner.current = true;
        }

        const prevP = robotProgress.current;
        robotProgress.current = (robotProgress.current + dt / 26000) % 1;

        if (robotHeadingToCorner.current) {
          const reachedTopRight = prevP < 0.34 && robotProgress.current >= 0.34;
          const reachedTopLeft = prevP > 0.84 && robotProgress.current < 0.2;
          if (reachedTopRight || reachedTopLeft) {
            robotProgress.current = reachedTopRight ? 0.34 : 0.0;
            robotStateRef.current.isSitting = true;
            setRobotState(prev => ({ ...prev, isSitting: true }));
            robotHeadingToCorner.current = false;
            startSittingDialogLoop();
          }
        }
        updateRobotPosition(robotProgress.current);
      }
      requestAnimationFrame(stepRobot);
    };
    const rafId = requestAnimationFrame(stepRobot);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(rafId);
      clearSitTimers();
    };
  }, []);

  useEffect(() => {
    loadJobs(statusFilter);
  }, [statusFilter]);

  const toggleTheme = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    localStorage.setItem('northstar_theme', nextDark ? 'dark' : 'light');
  };

  const openAddModal = () => {
    setEditingJob(null);
    setFormData({ company: '', role: '', status: 'Applied', deadline: '', notes: '' });
    setFormErrors({});
    setAppModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingJob(item);
    setFormData({
      company: item.company || '',
      role: item.role || '',
      status: item.status || 'Applied',
      deadline: item.deadline || '',
      notes: item.notes || ''
    });
    setFormErrors({});
    setAppModalOpen(true);
  };

  const clearSitTimers = () => {
    robotSitTimers.current.forEach(t => clearTimeout(t));
    robotSitTimers.current = [];
  };

  const startSittingDialogLoop = () => {
    clearSitTimers();
    const schedule = (fn, delay) => {
      const id = setTimeout(fn, delay);
      robotSitTimers.current.push(id);
    };

    schedule(() => {
      setRobotState(prev => ({ ...prev, isWaving: true, isSmiling: true }));
      setRobotBubble({ visible: true, text: "You got it! Keep going", showClickAgain: false });

      schedule(() => {
        setRobotBubble(prev => ({ ...prev, visible: false }));
        setRobotState(prev => ({ ...prev, isWaving: false }));

        schedule(() => {
          setRobotState(prev => ({ ...prev, isWaving: true, isSmiling: true }));
          setRobotBubble({ visible: true, text: "View Due's", showClickAgain: false });

          schedule(() => {
            setRobotBubble(prev => ({ ...prev, visible: false }));
            setRobotState(prev => ({ ...prev, isWaving: false }));

            schedule(() => {
              setRobotState(prev => ({ ...prev, isWaving: true, isSmiling: true }));
              setRobotBubble({ visible: true, text: "I believe in you!", showClickAgain: false });

              schedule(() => {
                setRobotBubble(prev => ({ ...prev, visible: false }));
                setRobotState(prev => ({ ...prev, isWaving: false }));

                schedule(() => {
                  setRobotState(prev => ({ ...prev, isSitting: false, isSmiling: false }));
                  robotHeadingToCorner.current = false;
                  robotLastTouch.current = performance.now();
                }, 3000);
              }, 5000);
            }, 1000);
          }, 8000);
        }, 1000);
      }, 3000);
    }, 20000);
  };

  const updateRobotPosition = (p) => {
    if (!statsBoxRef.current) return;
    const w = statsBoxRef.current.offsetWidth || 300;
    const h = statsBoxRef.current.offsetHeight || 96;
    const minX = -18;
    const maxX = Math.max(minX + 10, w - 30);
    const minY = -48;
    const maxY = Math.max(minY + 10, h - 14);

    let x = minX, y = minY, rotY = 0, rotZ = 0, scaleX = 1, walkingRight = true;

    if (p < 0.34) {
      const t = p / 0.34;
      x = minX + (maxX - minX) * t;
      const turn = t > 0.85 ? smoothStep((t - 0.85) / 0.15) : 0;
      rotY = 20 * (1 - turn);
      rotZ = 2 * (1 - turn);
    } else if (p < 0.50) {
      const t = (p - 0.34) / 0.16;
      x = maxX;
      y = minY + (maxY - minY) * t;
      const turn = smoothStep(t);
      if (turn < 0.5) {
        rotY = 24 * (1 - turn * 2);
        rotZ = 2 * (1 - turn * 2);
      } else {
        scaleX = -1;
        rotY = 24 * ((turn - 0.5) * 2);
        rotZ = 2 * ((turn - 0.5) * 2);
        walkingRight = false;
      }
    } else if (p < 0.84) {
      const t = (p - 0.50) / 0.34;
      x = maxX - (maxX - minX) * t;
      y = maxY;
      const turn = t > 0.85 ? smoothStep((t - 0.85) / 0.15) : 0;
      scaleX = -1;
      rotY = 20 * (1 - turn);
      rotZ = 2 * (1 - turn);
      walkingRight = false;
    } else {
      const t = (p - 0.84) / 0.16;
      x = minX;
      y = maxY - (maxY - minY) * t;
      const turn = smoothStep(t);
      if (turn < 0.5) {
        scaleX = -1;
        rotY = 24 * (1 - turn * 2);
        rotZ = 2 * (1 - turn * 2);
        walkingRight = false;
      } else {
        scaleX = 1;
        rotY = 24 * ((turn - 0.5) * 2);
        rotZ = 2 * ((turn - 0.5) * 2);
      }
    }
    setRobotPos({ x, y, scaleX, rotY, rotZ, walkingRight });
  };

  const smoothStep = (t) => t * t * (3 - 2 * t);

  const wakeUpRobot = () => {
    robotLastTouch.current = performance.now();
    clearSitTimers();
    if (robotState.isSitting || robotHeadingToCorner.current) {
      robotHeadingToCorner.current = false;
      setRobotState(prev => ({ ...prev, isSitting: false, isWaving: false, isSmiling: false }));
    }
  };

  const handleRobotClick = (e) => {
    e.stopPropagation();
    wakeUpRobot();
    const nextStage = (robotState.clickStage + 1) % 4;

    if (nextStage === 0) {
      setRobotBubble({ visible: false, text: "", showClickAgain: false });
      setRobotLiveBubble(false);
      setRobotState(prev => ({ ...prev, isSmiling: false, isInteracting: false, clickStage: 0 }));
    } else if (nextStage === 1) {
      setRobotState(prev => ({ ...prev, isSmiling: true, isInteracting: true, clickStage: 1 }));
      setRobotBubble({ visible: true, text: "HI! Bro What's up", showClickAgain: false });
    } else if (nextStage === 2) {
      setRobotState(prev => ({ ...prev, isSmiling: true, isInteracting: true, clickStage: 2 }));
      setRobotBubble({ visible: true, text: "See Due's!!", showClickAgain: true });
    } else if (nextStage === 3) {
      setRobotBubble({ visible: false, text: "", showClickAgain: false });
      setRobotLiveBubble(true);
      setRobotState(prev => ({ ...prev, isSmiling: true, isInteracting: true, clickStage: 3 }));
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.company.trim()) errors.company = 'Please enter the company name.';
    if (!formData.role.trim()) errors.role = 'Please enter the role title.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const method = editingJob ? 'PUT' : 'POST';
    const url = editingJob ? `${API_URL}/${editingJob._id}` : API_URL;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to save application');
      setAppModalOpen(false);
      setEditingJob(null);
      setFormData({ company: '', role: '', status: 'Applied', deadline: '', notes: '' });
      setFormErrors({});
      await loadJobs(statusFilter);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!jobToDelete) return;
    try {
      const res = await fetch(`${API_URL}/${jobToDelete._id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setDeleteModalOpen(false);
      setJobToDelete(null);
      await loadJobs(statusFilter);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update status');
      await loadJobs(statusFilter);
    } catch (err) {
      setError(err.message);
    }
  };

  const daysUntil = (dateStr) => {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return null;
    const target = new Date(y, m - 1, d, 12);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    return Math.round((target - today) / (1000 * 60 * 60 * 24));
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Assessment': return 'bg-warning-container text-on-warning-container';
      case 'Interview': return 'bg-[#2563EB] dark:bg-[#3B82F6] text-[#FFFFFF]';
      case 'Offer': return 'bg-[#0F766E] text-[#FFFFFF]';
      case 'Rejected': return 'bg-[#BA1A1A] text-[#FFFFFF]';
      default: return 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface';
    }
  };

  const dueSoonItems = allJobs
    .filter(j => {
      const d = daysUntil(j.deadline);
      return d !== null && d >= 0 && d <= 7 && j.status !== 'Offer' && j.status !== 'Rejected';
    })
    .sort((a, b) => daysUntil(a.deadline) - daysUntil(b.deadline));

  const filteredJobs = jobs.filter(j => {
    const q = searchQuery.toLowerCase();
    return (
      (j.company || '').toLowerCase().includes(q) ||
      (j.role || '').toLowerCase().includes(q) ||
      (j.notes || '').toLowerCase().includes(q)
    );
  });

  const totalTracked = allJobs.length;
  const activeCount = allJobs.filter(j => j.status !== 'Offer' && j.status !== 'Rejected').length;
  const liveEndpointLabel = statusFilter === 'All'
    ? 'GET /api/applications'
    : `GET /api/applications?status=${statusFilter}`;

  return (
    <div className="app-container min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface transition-colors duration-state-change font-body antialiased">

      {/* Error Banner */}
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-[#BA1A1A] text-[#FFFFFF] px-6 py-3 rounded-full shadow-lg flex items-center gap-3 cursor-pointer animate-in fade-in slide-in-from-top-4" onClick={() => setError(null)}>
          <span className="material-symbols-outlined text-[20px]">error</span>
          <span className="font-label text-label-md">{error} (click to dismiss)</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 lg:static w-72 lg:w-64 shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container-lowest border-r border-light-outline-variant/70 dark:border-dark-outline-variant p-6 flex-col justify-between gap-6 transition-all duration-300`}>
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[20px]">explore</span>
              </div>
              <div>
                <span className="font-headline text-headline-sm block leading-none">Northstar</span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Student pipeline</span>
              </div>
            </div>
            <button
              type="button"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              onClick={() => setIsSidebarOpen(false)}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">menu_open</span>
            </button>
          </div>

          {/* Profile Card */}
          <div className="flex items-center gap-3 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant rounded-lg p-3">
            <div className="w-9 h-9 shrink-0 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-label text-label-md">
              SM
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-sm text-light-on-surface dark:text-dark-on-surface leading-tight">Shaik Mazher</span>
              <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight mt-0.5">CS Student · Internships</span>
            </div>
          </div>

          {/* Quick Access */}
          <nav className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-2.5 pb-1">Quick access</span>
            <button
              type="button"
              onClick={() => { setStatusFilter('All'); setSearchQuery(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors cursor-pointer ${statusFilter === 'All' ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'}`}
            >
              <span className="inline-flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px]">view_list</span>
                <span className="font-label text-label-md">All applications</span>
              </span>
              <span className="font-mono text-mono-sm tabular-nums">{allJobs.length}</span>
            </button>
            <button
              type="button"
              onClick={() => { document.getElementById('due-soon-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="inline-flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px]">schedule</span>
                <span className="font-label text-label-md">Due soon</span>
              </span>
              <span className="font-mono text-mono-sm text-warning tabular-nums">{dueSoonItems.length}</span>
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span className="font-label text-label-md">Add application</span>
            </button>
            <button
              type="button"
              onClick={() => setSpecModalOpen(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">architecture</span>
              <span className="font-label text-label-md">API & Stack</span>
            </button>
          </nav>

          {/* Stages */}
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant px-2.5 pb-1">Stages</span>
            {PIPELINE_STATUSES.map(st => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  document.getElementById('pipeline-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md transition-colors cursor-pointer ${statusFilter === st ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'}`}
              >
                <span className="font-label text-label-md">{st}</span>
                <span className="font-mono text-mono-sm tabular-nums">{allJobs.filter(j => j.status === st).length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="hidden lg:flex flex-col gap-1.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-4">
            <span className="font-label text-label-md text-light-primary dark:text-dark-primary">72-hour focus</span>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Update each stage as soon as you reply so urgent deadlines stay visible.</p>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-full cursor-pointer bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-sky-mist transition-colors"
          >
            <span className="font-label text-label-md">{isDarkMode ? 'Light mode' : 'Night mode'}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high p-1">
              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${!isDarkMode ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant'}`}>
                <span className="material-symbols-outlined text-[16px]">light_mode</span>
              </span>
              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${isDarkMode ? 'bg-dark-primary text-dark-on-primary' : 'text-light-on-surface-variant'}`}>
                <span className="material-symbols-outlined text-[16px]">dark_mode</span>
              </span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border-b border-light-outline-variant/60 dark:border-dark-outline-variant transition-colors">
          <div className="max-w-[1040px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {!isSidebarOpen && (
                <button
                  type="button"
                  title="Open sidebar"
                  aria-label="Open sidebar"
                  onClick={() => setIsSidebarOpen(true)}
                  className="w-9 h-9 rounded-full cursor-pointer bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant flex items-center justify-center hover:border-sky-mist transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">menu</span>
                </button>
              )}
              <div className="min-w-0">
                <span className="font-title text-title-md block">Application Tracker</span>
                <span className="hidden sm:block font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Applied → Assessment → Interview → Offer</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSpecModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full cursor-pointer bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-sky-mist/40 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">architecture</span>
                <span className="font-label text-label-lg">API & Stack</span>
              </button>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full cursor-pointer bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-nordic-royal dark:hover:bg-light-primary shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span className="font-label text-label-lg hidden sm:inline">Add application</span>
                <span className="font-label text-label-lg sm:hidden">Add</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-[1040px] w-full mx-auto px-6 py-8 flex flex-col gap-10">

          {/* Hero Section (z-30 ensures robot popover always floats above Due Soon cards) */}
          <section className="relative z-30 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-prose flex flex-col gap-2">
              <h1 className="font-display text-3xl md:text-5xl text-balance">Keep every application in one calm place</h1>
              <p className="font-body text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">No more hunting through WhatsApp, email threads, or notebooks. Track each role from first click to offer, and spot 72-hour assessments before they sneak up.</p>
            </div>

            {/* Stats Box with Robot */}
            <div ref={statsBoxRef} id="stats-box-wrap" className="relative mt-8 md:mt-0 w-full sm:w-auto flex items-center justify-between sm:justify-start gap-4 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant rounded-lg px-9 py-6 shadow-sm shrink-0">

              {/* Robot Cloud Bubble */}
              {robotBubble.visible && !robotLiveBubble && (
                <div className="robot-cloud-bubble absolute z-50 w-max max-w-[230px] pointer-events-none" style={{ left: Math.max(76, Math.min(statsBoxRef.current?.offsetWidth ? statsBoxRef.current.offsetWidth - 76 : 300, robotPos.x + 21)), top: robotPos.y - 6, transform: 'translate(-50%, -100%)' }}>
                  <div className="relative rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shadow-lg px-4 py-2 flex flex-col">
                    <span className="font-label text-label-md leading-snug">{robotBubble.text}</span>
                    {robotBubble.showClickAgain && <span className="font-label text-label-sm text-light-primary dark:text-dark-primary self-end leading-none mt-0.5 opacity-80">click again..</span>}
                  </div>
                  <div className="flex flex-col items-center gap-0.5 mt-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"></span>
                  </div>
                </div>
              )}

              {/* Robot Live Bubble */}
              {robotLiveBubble && (
                <div className="absolute top-full right-0 mt-3 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant">
                    <span className="font-label text-label-md text-light-primary dark:text-dark-primary">See The Due soon</span>
                    <button type="button" onClick={(e) => { e.stopPropagation(); setRobotLiveBubble(false); setRobotState(prev => ({ ...prev, clickStage: 0, isInteracting: false, isSmiling: false })); }} className="inline-flex items-center justify-center w-6 h-6 rounded-full cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {dueSoonItems.length === 0 ? (
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">All caught up for the next 7 days.</p>
                    ) : (
                      dueSoonItems.map(item => {
                        const d = daysUntil(item.deadline);
                        const countdown = d === 0 ? 'Today' : d === 1 ? '24h' : `${d}d`;
                        return (
                          <div key={item._id} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-label text-label-sm truncate">{item.company}</span>
                              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">&middot; {item.status}</span>
                            </div>
                            <span className="font-mono text-mono-sm text-warning shrink-0 tabular-nums">{countdown}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* Robot Mascot */}
             <button
                type="button"
                id="stats-robot"
                className="robot-patrol absolute top-0 left-0 w-12 h-[54px] flex items-center justify-center cursor-pointer z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-crisp-azure rounded-md"
                style={{ transform: `translate3d(${robotPos.x}px, ${robotPos.y}px, 0)` }}
                onClick={handleRobotClick}
                onMouseEnter={() => {
                  wakeUpRobot();
                  if (!robotLiveBubble) {
                    robotStateRef.current.isInteracting = true;
                    setRobotState(prev => ({ ...prev, isSmiling: true, isInteracting: true }));
                    setRobotBubble({ visible: true, text: "HI! Bro What's up", showClickAgain: false });
                  }
                }}
                onMouseLeave={() => {
                  robotLastTouch.current = performance.now();
                  if (!robotLiveBubble) {
                    robotStateRef.current.isInteracting = false;
                    setRobotBubble({ visible: false, text: "", showClickAgain: false });
                    setRobotState(prev => ({ ...prev, isSmiling: false, isInteracting: false, clickStage: 0 }));
                  }
                }}
              >
                <RobotSVG
                  isSitting={robotState.isSitting}
                  isSmiling={robotState.isSmiling}
                  isWaving={robotState.isWaving}
                  isInteracting={robotState.isInteracting}
                  scaleX={robotPos.scaleX}
                  rotY={robotPos.rotY}
                  rotZ={robotPos.rotZ}
                />
              </button>

              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Total tracked</span>
                <span className="font-headline text-2xl tabular-nums">{totalTracked}</span>
              </div>
              <div className="w-px h-8 bg-light-outline-variant/60 dark:bg-dark-outline-variant"></div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Active</span>
                <span className="font-headline text-2xl text-light-primary dark:text-dark-primary tabular-nums">{activeCount}</span>
              </div>
              <div className="w-px h-8 bg-light-outline-variant/60 dark:bg-dark-outline-variant"></div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Due soon</span>
                <span className="font-headline text-2xl text-warning tabular-nums">{dueSoonItems.length}</span>
              </div>
            </div>
          </section>

          {/* Due Soon Section */}
          <section id="due-soon-section" className="relative z-10 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">schedule</span>
                <h2 className="font-headline text-xl">Due soon</h2>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Deadlines within the next 7 days</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {dueSoonItems.length === 0 ? (
                <div className="col-span-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-6 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body">All caught up—no deadlines in the next 7 days.</div>
              ) : (
                dueSoonItems.slice(0, 3).map(item => {
                  const d = daysUntil(item.deadline);
                  const countdown = d === 0 ? 'Due today' : d === 1 ? 'Due in 24h' : `Due in ${d}d`;
                  const badgeTone = d <= 2 ? 'bg-warning-container text-on-warning-container' : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container';
                  return (
                    <article key={item._id} className="h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-6 shadow-sm hover:border-sky-mist dark:hover:border-dark-primary hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2">
                      <header className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-title text-title-md">{item.company}</h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.role}</p>
                        </div>
                        <span className={`font-mono text-[10px] px-2.5 py-1 rounded-full ${badgeTone} tabular-nums shrink-0`}>{countdown}</span>
                      </header>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">{item.notes || 'No notes added yet.'}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className={`font-label text-[11px] px-2.5 py-0.5 rounded-full ${getStatusBadgeClass(item.status)}`}>{item.status}</span>
                        <button type="button" onClick={() => openEditModal(item)} className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer">Edit</button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>

          {/* Pipeline Section */}
          <section id="pipeline-section" className="relative z-10 flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <h2 className="font-headline text-xl">Your pipeline</h2>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">{filteredJobs.length} shown</span>
                </div>

                <div className="w-full md:w-80">
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined text-[18px] text-light-outline dark:text-dark-outline absolute left-3.5 pointer-events-none">search</span>
                    <input
                      type="search"
                      placeholder="Search company, role, or notes..."
                      className="w-full rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-10 pr-4 py-2 text-sm focus:border-crisp-azure focus:ring-2 focus:ring-crisp-azure/25 focus:outline-none transition-colors"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {STATUSES.map(status => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${statusFilter === status ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm' : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-sky-mist hover:text-light-on-surface dark:hover:text-dark-on-surface'}`}
                  >
                    <span className="font-label text-label-md">{status}</span>
                    <span className="font-mono text-xs opacity-80 tabular-nums">{status === 'All' ? allJobs.length : allJobs.filter(j => j.status === status).length}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {loading && allJobs.length === 0 ? (
                <div className="col-span-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-12 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Loading applications...
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="col-span-full rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-12 text-center flex flex-col items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]">inbox</span>
                  </div>
                  <div className="max-w-sm flex flex-col gap-1">
                    <h3 className="font-title text-title-md">Nothing matches that filter yet</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Try clearing your search or status filter, or add a new application to your pipeline.</p>
                  </div>
                  <button type="button" onClick={() => { setStatusFilter('All'); setSearchQuery(''); }} className="px-6 py-2 rounded-full cursor-pointer bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-sky-mist/40 transition-colors">
                    <span className="font-label text-label-lg">Reset filters</span>
                  </button>
                </div>
              ) : (
                filteredJobs.map(item => {
                  const d = daysUntil(item.deadline);
                  const deadlineLabel = item.deadline
                    ? (d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : item.deadline)
                    : 'No deadline';
                  return (
                    <article key={item._id} className="h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-6 shadow-sm hover:shadow-md hover:border-sky-mist dark:hover:border-dark-primary hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4">
                      <header className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-title text-title-md">{item.company}</h3>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.role}</p>
                        </div>

                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item._id, e.target.value)}
                          className={`rounded-full border-0 py-1 pl-3 pr-7 font-label text-xs cursor-pointer focus:ring-2 focus:ring-crisp-azure ${getStatusBadgeClass(item.status)}`}
                        >
                          {PIPELINE_STATUSES.map(st => <option key={st} value={st} className="bg-light-surface-container-lowest text-light-on-surface dark:bg-dark-surface-container dark:text-dark-on-surface">{st}</option>)}
                        </select>
                      </header>

                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">{item.notes || 'No notes yet—click edit to add assessment links or reminders.'}</p>

                      <footer className="flex items-center justify-between pt-4 border-t border-light-outline-variant/40 dark:border-dark-outline-variant">
                        <div className="flex items-center gap-3 text-light-outline dark:text-dark-outline">
                          <span className="inline-flex items-center gap-1 font-label text-[11px] tabular-nums">
                            <span className="material-symbols-outlined text-[15px]">event</span>
                            {deadlineLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button type="button" title="Edit application" onClick={() => openEditModal(item)} className="inline-flex items-center justify-center w-8 h-8 rounded-full cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-primary transition-colors">
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button type="button" title="Delete application" onClick={() => { setJobToDelete(item); setDeleteModalOpen(true); }} className="inline-flex items-center justify-center w-8 h-8 rounded-full cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-error-container hover:text-light-error transition-colors">
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </footer>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </main>

        <footer className="border-t border-light-outline-variant/50 dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 mt-10">
          <div className="max-w-[1040px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="font-body text-body-sm">Built for students: Applied → Assessment → Interview → Offer</span>
            <span className="font-mono text-xs opacity-70">{liveEndpointLabel}</span>
          </div>
        </footer>
      </div>

      {/* Add/Edit Modal */}
      {isAppModalOpen && (
        <div className="fixed inset-0 z-[60] bg-midnight-slate/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/70 dark:border-dark-outline-variant shadow-2xl animate-in fade-in zoom-in-95">
            <form onSubmit={handleFormSubmit}>
              <header className="flex items-start justify-between gap-4 p-6 border-b border-light-outline-variant/50 dark:border-dark-outline-variant">
                <div>
                  <h2 className="font-headline text-xl">{editingJob ? 'Edit application' : 'Add application'}</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">Store the role, status, and deadline so nothing slips through the cracks.</p>
                </div>
                <button type="button" onClick={() => setAppModalOpen(false)} className="inline-flex items-center justify-center w-9 h-9 rounded-full cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors">
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </header>

              <div className="p-6 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md">Company <span className="text-light-error">*</span></span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Linear"
                      className={`w-full rounded-md border ${formErrors.company ? 'border-light-error' : 'border-light-outline-variant dark:border-dark-outline-variant'} bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 py-2 text-sm focus:border-crisp-azure focus:ring-2 focus:ring-crisp-azure/25 focus:outline-none`}
                      value={formData.company}
                      onChange={e => { setFormData({ ...formData, company: e.target.value }); if (formErrors.company) setFormErrors({ ...formErrors, company: null }); }}
                    />
                    {formErrors.company && <span className="font-body text-xs text-light-error">{formErrors.company}</span>}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md">Role <span className="text-light-error">*</span></span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Frontend Intern"
                      className={`w-full rounded-md border ${formErrors.role ? 'border-light-error' : 'border-light-outline-variant dark:border-dark-outline-variant'} bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 py-2 text-sm focus:border-crisp-azure focus:ring-2 focus:ring-crisp-azure/25 focus:outline-none`}
                      value={formData.role}
                      onChange={e => { setFormData({ ...formData, role: e.target.value }); if (formErrors.role) setFormErrors({ ...formErrors, role: null }); }}
                    />
                    {formErrors.role && <span className="font-body text-xs text-light-error">{formErrors.role}</span>}
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md">Status</span>
                    <select
                      className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 py-2 text-sm focus:border-crisp-azure focus:ring-2 focus:ring-crisp-azure/25 focus:outline-none"
                      value={formData.status}
                      onChange={e => setFormData({ ...formData, status: e.target.value })}
                    >
                      {PIPELINE_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md">Deadline (optional)</span>
                    <input
                      type="date"
                      className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 py-2 text-sm tabular-nums focus:border-crisp-azure focus:ring-2 focus:ring-crisp-azure/25 focus:outline-none"
                      value={formData.deadline}
                      onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md">Notes (optional)</span>
                    <span className="font-mono text-[10px] text-light-outline tabular-nums">{(formData.notes || '').length} / 240</span>
                  </div>
                  <textarea
                    rows="3"
                    maxLength="240"
                    placeholder="72-hour assessment link, recruiter contact, or prep reminders..."
                    className="w-full rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3.5 py-2 text-sm focus:border-crisp-azure focus:ring-2 focus:ring-crisp-azure/25 focus:outline-none resize-none"
                    value={formData.notes}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  />
                </label>
              </div>

              <footer className="flex items-center justify-end gap-3 px-6 py-4 bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 border-t border-light-outline-variant/50 dark:border-dark-outline-variant rounded-b-xl">
                <button type="button" onClick={() => setAppModalOpen(false)} className="px-5 py-2 rounded-full cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors">
                  <span className="font-label text-label-lg">Cancel</span>
                </button>
                <button type="submit" className="px-6 py-2 rounded-full cursor-pointer bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-nordic-royal dark:hover:bg-light-primary transition-all">
                  <span className="font-label text-label-lg">{editingJob ? 'Save changes' : 'Save application'}</span>
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[60] bg-midnight-slate/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/70 dark:border-dark-outline-variant shadow-2xl animate-in fade-in zoom-in-95">
            <header className="p-6 pb-2">
              <h2 className="font-headline text-xl">Remove application?</h2>
            </header>
            <div className="px-6 pb-6">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                This will remove <strong>{jobToDelete?.company}</strong> from your pipeline.
              </p>
            </div>
            <footer className="flex items-center justify-end gap-3 px-6 py-4 bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 border-t border-light-outline-variant/50 dark:border-dark-outline-variant rounded-b-xl">
              <button type="button" onClick={() => setDeleteModalOpen(false)} className="px-5 py-2 rounded-full cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors">
                <span className="font-label text-label-lg">Keep it</span>
              </button>
              <button type="button" onClick={handleDelete} className="px-6 py-2 rounded-full cursor-pointer bg-light-error text-light-on-error hover:opacity-90 transition-all">
                <span className="font-label text-label-lg">Remove</span>
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Spec Modal */}
      {isSpecModalOpen && (
        <div className="fixed inset-0 z-[60] bg-midnight-slate/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/70 dark:border-dark-outline-variant shadow-2xl animate-in fade-in zoom-in-95">
            <header className="flex items-start justify-between gap-4 p-6 border-b border-light-outline-variant/50 dark:border-dark-outline-variant">
              <div>
                <h2 className="font-headline text-xl">Project brief, API & stack</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">Why this app exists and how each piece fits together.</p>
              </div>
              <button type="button" onClick={() => setSpecModalOpen(false)} className="inline-flex items-center justify-center w-9 h-9 rounded-full cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="p-6 flex flex-col gap-6 max-h-[70vh] overflow-y-auto">
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high p-4 flex flex-col gap-1.5">
                <h3 className="font-title text-title-md">Problem & 72-hour story</h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Students apply across portals, emails, and college groups—leaving deadlines scattered in WhatsApp and notebooks. This assessment itself came with a 72-hour deadline, making it easy to lose track without one calm pipeline.</p>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-title text-title-md">REST API Routes & status codes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-md border border-light-outline-variant/70 dark:border-dark-outline-variant p-3 flex flex-col gap-1">
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary">POST /api/applications</span>
                    <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">201 Created · 400 Validation error</span>
                  </div>
                  <div className="rounded-md border border-light-outline-variant/70 dark:border-dark-outline-variant p-3 flex flex-col gap-1">
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary">GET /api/applications?status=</span>
                    <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">200 OK (all or filtered list) · 500 Server</span>
                  </div>
                  <div className="rounded-md border border-light-outline-variant/70 dark:border-dark-outline-variant p-3 flex flex-col gap-1">
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary">PUT /api/applications/:id</span>
                    <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">200 Updated · 404 Not found</span>
                  </div>
                  <div className="rounded-md border border-light-outline-variant/70 dark:border-dark-outline-variant p-3 flex flex-col gap-1">
                    <span className="font-mono text-xs text-light-primary dark:text-dark-primary">DELETE /api/applications/:id</span>
                    <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">200 Deleted · 404 Not found</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-title text-title-md">Stack & why each piece</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <li className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high p-3"><strong className="text-light-on-surface dark:text-dark-on-surface">MongoDB Atlas + Mongoose:</strong> Free cloud database with schema validation and timestamps.</li>
                  <li className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high p-3"><strong className="text-light-on-surface dark:text-dark-on-surface">Node + Express:</strong> Lightweight API server with cors and dotenv.</li>
                  <li className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high p-3"><strong className="text-light-on-surface dark:text-dark-on-surface">React + Vite:</strong> Fast UI using native fetch to keep dependencies low.</li>
                  <li className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high p-3"><strong className="text-light-on-surface dark:text-dark-on-surface">Tailwind CSS:</strong> Utility-first styling with Light & Dark themes.</li>
                </ul>
              </div>
            </div>

            <footer className="flex items-center justify-end px-6 py-4 bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60 border-t border-light-outline-variant/50 dark:border-dark-outline-variant rounded-b-xl">
              <button type="button" onClick={() => setSpecModalOpen(false)} className="px-6 py-2 rounded-full cursor-pointer bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-nordic-royal dark:hover:bg-light-primary transition-all">
                <span className="font-label text-label-lg">Back to tracker</span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;