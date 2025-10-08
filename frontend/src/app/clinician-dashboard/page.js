'use client';
import { useEffect, useState, useMemo } from 'react';

// --- Reusable Components ---

// NavLink for the sidebar
const NavLink = ({ icon, text, active = false, onClick }) => (
    <div onClick={onClick} className={`nav-link ${active ? 'active' : ''}`}>
      <div className="nav-link-icon">{icon}</div>
      <p className="nav-link-text">{text}</p>
    </div>
);

// --- View Components for each tab ---

const DashboardView = ({ patients }) => {
  const totalPatients = patients.length;
  const activeAlerts = patients.filter(p => p.alert).length;

  return (
    <div>
      <h1 className="view-title">Dashboard</h1>
      <div className="dashboard-grid">
        <div className="card">
          <h2 className="card-title-secondary">Total Patients</h2>
          <p className="card-metric-main text-blue">{totalPatients}</p>
        </div>
        <div className="card">
          <h2 className="card-title-secondary">Active Alerts</h2>
          <p className={`card-metric-main ${activeAlerts > 0 ? 'text-red' : 'text-green'}`}>{activeAlerts}</p>
        </div>
         <div className="card">
          <h2 className="card-title-secondary">Overall Compliance</h2>
          <p className="card-metric-main">78%</p>
        </div>
      </div>
      <div className="mt-8">
        <h2 className="view-subtitle">Patient Compliance Trend</h2>
        <div className="card">
             <img src="https://placehold.co/1000x400/F1F5F9/4A5568?text=Compliance+Chart+Placeholder" alt="Data visualization chart" className="chart-placeholder"/>
        </div>
      </div>
    </div>
  );
};

const PatientsView = ({ patients, setPatients }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState({ alert: false, sort: null });

  const filteredAndSortedPatients = useMemo(() => {
    let patientList = [...patients];
    
    if (searchTerm) {
      patientList = patientList.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filter.alert) {
      patientList = patientList.filter(p => p.alert);
    }
    
    if (filter.sort === 'score_asc') {
      patientList.sort((a, b) => a.score - b.score);
    } else if (filter.sort === 'score_desc') {
      patientList.sort((a, b) => b.score - a.score);
    }

    return patientList;
  }, [patients, searchTerm, filter]);

  const toggleSort = () => {
    setFilter(prev => {
      if (prev.sort === 'score_desc' || prev.sort === null) {
        return { ...prev, sort: 'score_asc' };
      }
      return { ...prev, sort: 'score_desc' };
    });
  };

  return (
    <div>
      <h1 className="view-title">Patients</h1>
      <div className="controls-container">
        <div className="search-and-filters">
          <div className="search-bar-wrapper">
            <div className="search-icon-wrapper">
              <svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"></path></svg>
            </div>
            <input
              placeholder="Search patients by name or ID"
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-buttons-wrapper">
            <button onClick={() => setFilter(prev => ({...prev, alert: !prev.alert}))} className={`filter-button ${filter.alert ? 'active-filter-alert' : ''}`}>
              <p>Alert Status</p>
              <div className="filter-button-icon"><svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"></path></svg></div>
            </button>
            <button onClick={toggleSort} className="filter-button">
              <p>Compliance Score</p>
              <div className="filter-button-icon"><svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 256 256"><path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"></path></svg></div>
            </button>
          </div>
        </div>
        <div className="table-container">
          <div className="table-wrapper">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Compliance Score</th>
                  <th>Alert Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedPatients.length > 0 ? (
                  filteredAndSortedPatients.map((patient) => (
                    <tr key={patient.id}>
                      <td className="font-medium">{patient.name}</td>
                      <td className="text-secondary">{patient.id}</td>
                      <td>
                        <div className="compliance-score-cell">
                          <div className="progress-bar-container">
                            <div className="progress-bar" style={{ width: `${patient.score}%` }}></div>
                          </div>
                          <p>{patient.score}</p>
                        </div>
                      </td>
                      <td>
                        <button className={`status-button ${patient.alert ? 'alert-btn' : 'no-alert-btn'}`}>
                          <span>{patient.alert ? 'Alert' : 'No Alert'}</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="empty-table-cell">No patients found. Add a patient to get started.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const DemoView = ({ title, description, items }) => (
    <div>
        <h1 className="view-title">{title}</h1>
        <p className="view-description">{description}</p>
        <div className="dashboard-grid">
            {items.map(item => (
                <div key={item.title} className="card demo-card">
                    <h3 className="demo-card-title">{item.title}</h3>
                    <p className="demo-card-desc">{item.desc}</p>
                </div>
            ))}
        </div>
    </div>
);

export default function ClinicianDashboard() {
  const [activeView, setActiveView] = useState('patients');
  const [patients, setPatients] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientScore, setNewPatientScore] = useState(80);
  
  const handleAddPatient = (e) => {
    e.preventDefault();
    if (newPatientName.trim() === '') return;
    const newPatient = {
      id: `PT${Math.floor(Math.random() * 90000) + 10000}`,
      name: newPatientName,
      score: parseInt(newPatientScore, 10),
      alert: parseInt(newPatientScore, 10) < 70,
    };
    setPatients(prev => [...prev, newPatient]);
    setNewPatientName('');
    setNewPatientScore(80);
    setModalOpen(false);
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <DashboardView patients={patients} />;
      case 'patients': return <PatientsView patients={patients} setPatients={setPatients} />;
      case 'exercises': return <DemoView title="Exercise Library" description="Browse and assign exercises to patients." items={[ {title: 'Arm Raise', desc: 'A simple exercise for shoulder mobility.'}, {title: 'Shoulder Rotation', desc: 'Improves rotational cuff strength.'}, {title: 'Leg Extension', desc: 'Strengthens quadriceps.'} ]} />;
      case 'games': return <DemoView title="Cognitive Games" description="Engaging games to improve mental acuity." items={[ {title: 'Memory Match', desc: 'Test and improve short-term memory.'}, {title: 'Pattern Recognition', desc: 'Identify complex patterns quickly.'}, {title: 'Reaction Time Test', desc: 'Measure and improve reaction speed.'} ]} />;
      case 'resources': return <DemoView title="Patient Resources" description="Educational materials and guides for patients." items={[ {title: 'Guide to Nutrition', desc: 'Tips for a healthy diet during recovery.'}, {title: 'Understanding Your Treatment', desc: 'An overview of common treatment paths.'}, {title: 'Mental Wellness Guide', desc: 'Strategies for maintaining mental health.'} ]} />;
      case 'dataviz': return <DemoView title="Data Visualization" description="Analyze patient progress with detailed charts." items={[ {title: 'Compliance Over Time', desc: 'Track adherence to the program.'}, {title: 'Score Improvement', desc: 'Visualize performance gains.'}, {title: 'Alert Frequency', desc: 'Identify patterns in patient alerts.'} ]} />;
      default: return <PatientsView patients={patients} setPatients={setPatients} />;
    }
  };

  return (
    <>
      <style>{`
        /* --- General & Layout --- */
        body { font-family: 'Inter', 'Noto Sans', sans-serif; background-color: #f8fafb; margin: 0; }
        .dashboard-container { display: flex; min-height: 100vh; }
        .sidebar { display: flex; flex-direction: column; justify-content: space-between; width: 256px; padding: 1rem; border-right: 1px solid #e8edf3; background-color: white; }
        .main-content { flex: 1; padding: 1.5rem; }
        .view-title { color: #0e141b; letter-spacing: -0.025em; font-size: 1.875rem; font-weight: 700; line-height: 1.2; margin-bottom: 1rem; }
        .view-subtitle { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; }
        .view-description { color: #4a5568; margin-bottom: 1.5rem; }
        .mt-8 { margin-top: 2rem; }

        /* --- Sidebar --- */
        .sidebar-header { color: #0e141b; font-size: 1.25rem; font-weight: 700; padding: 0.5rem; }
        .sidebar-nav-section { display: flex; flex-direction: column; gap: 0.5rem; }
        .sidebar-footer { display: flex; flex-direction: column; gap: 1rem; }
        .nav-link { display: flex; align-items: center; gap: 0.75rem; padding: 0.5rem 0.75rem; border-radius: 0.5rem; cursor: pointer; transition: background-color 0.2s; }
        .nav-link:hover { background-color: #f1f5f9; }
        .nav-link.active { background-color: #e8edf3; }
        .nav-link-icon { color: #0e141b; width: 24px; height: 24px; }
        .nav-link-text { color: #0e141b; font-size: 0.875rem; font-weight: 500; line-height: 1.25rem; }
        .sidebar-button { display: flex; align-items: center; justify-content: center; height: 2.5rem; padding: 0 1rem; border-radius: 0.5rem; background-color: #4696e7; color: #f8fafb; font-size: 0.875rem; font-weight: 700; cursor: pointer; transition: background-color 0.2s; border: none; }
        .sidebar-button:hover { background-color: #3b82f6; }

        /* --- Cards --- */
        .card { background-color: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); }
        .card-title-secondary { color: #6b7280; font-weight: 600; }
        .card-metric-main { font-size: 2.25rem; font-weight: 700; margin-top: 0.5rem; }
        .text-blue { color: #3b82f6; }
        .text-red { color: #ef4444; }
        .text-green { color: #22c55e; }
        .chart-placeholder { width: 100%; height: auto; border-radius: 0.5rem; }

        /* --- Dashboard Grid --- */
        .dashboard-grid { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 1.5rem; }
        @media (min-width: 768px) { .dashboard-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (min-width: 1024px) { .dashboard-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        .demo-card { transition: box-shadow 0.2s; }
        .demo-card:hover { box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); }
        .demo-card-title { font-weight: 700; font-size: 1.125rem; color: #1d4ed8; }
        .demo-card-desc { color: #6b7280; margin-top: 0.5rem; }

        /* --- Patients View --- */
        .controls-container { display: flex; flex-direction: column; gap: 1rem; }
        .search-and-filters { display: flex; flex-direction: column; gap: 0.75rem; }
        @media (min-width: 768px) { .search-and-filters { flex-direction: row; } }
        .search-bar-wrapper { flex-grow: 1; display: flex; height: 3rem; width: 100%; }
        .search-icon-wrapper { display: flex; align-items: center; justify-content: center; background-color: #e8edf3; padding-left: 1rem; border-top-left-radius: 0.5rem; border-bottom-left-radius: 0.5rem; color: #4f7396; }
        .search-input { width: 100%; border: none; background-color: #e8edf3; border-top-right-radius: 0.5rem; border-bottom-right-radius: 0.5rem; padding: 0 1rem; color: #0e141b; font-size: 1rem; }
        .search-input:focus { outline: 2px solid #3b82f6; outline-offset: 2px; }
        .filter-buttons-wrapper { display: flex; gap: 0.75rem; }
        .filter-button { display: flex; align-items: center; justify-content: center; height: 3rem; background-color: #e8edf3; border-radius: 0.5rem; padding: 0 1rem; gap: 0.5rem; border: none; cursor: pointer; font-size: 0.875rem; font-weight: 500; color: #0e141b; }
        .filter-button.active-filter-alert { background-color: #fee2e2; border: 2px solid #ef4444; }
        .filter-button-icon { width: 20px; height: 20px; }
        .table-container { border-radius: 0.5rem; border: 1px solid #d0dbe6; background-color: white; overflow: hidden; }
        .table-wrapper { overflow-x: auto; }
        .patient-table { width: 100%; }
        .patient-table th, .patient-table td { padding: 0.75rem 1rem; text-align: left; font-size: 0.875rem; }
        .patient-table th { background-color: #f8fafb; font-weight: 500; color: #0e141b; }
        .patient-table tbody tr { border-top: 1px solid #d0dbe6; }
        .compliance-score-cell { display: flex; align-items: center; gap: 0.75rem; }
        .progress-bar-container { width: 6rem; background-color: #d0dbe6; border-radius: 9999px; overflow: hidden; }
        .progress-bar { height: 0.5rem; background-color: #4696e7; border-radius: 9999px; }
        .status-button { display: flex; align-items: center; justify-content: center; width: 6rem; height: 2rem; border-radius: 0.5rem; font-size: 0.875rem; font-weight: 500; border: none; }
        .alert-btn { background-color: #fecaca; color: #991b1b; }
        .no-alert-btn { background-color: #e8edf3; color: #0e141b; }
        .empty-table-cell { text-align: center; padding: 2.5rem; color: #6b7280; }
        .text-secondary { color: #4f7396; }

        /* --- Modal --- */
        .modal-backdrop { position: fixed; inset: 0; background-color: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 50; }
        .modal-content { background-color: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1); max-width: 24rem; width: 100%; }
        .modal-title { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; }
        .modal-form label { display: block; font-size: 0.875rem; font-weight: 500; color: #374151; margin-bottom: 0.25rem; }
        .modal-form input { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #d1d5db; border-radius: 0.375rem; box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05); }
        .modal-form input:focus { border-color: #3b82f6; outline: 1px solid #3b82f6; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; }
        .modal-btn { padding: 0.5rem 1rem; border-radius: 0.375rem; border: none; cursor: pointer; }
        .modal-btn-cancel { background-color: #e5e7eb; color: #1f2937; }
        .modal-btn-cancel:hover { background-color: #d1d5db; }
        .modal-btn-submit { background-color: #2563eb; color: white; }
        .modal-btn-submit:hover { background-color: #1d4ed8; }
      `}</style>
      
      {isModalOpen && (
          <div className="modal-backdrop">
              <div className="modal-content">
                  <h2 className="modal-title">Add New Patient</h2>
                  <form onSubmit={handleAddPatient} className="modal-form">
                      <div style={{marginBottom: '1rem'}}>
                          <label htmlFor="patientName">Patient Name</label>
                          <input type="text" id="patientName" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} required />
                      </div>
                      <div style={{marginBottom: '1.5rem'}}>
                          <label htmlFor="complianceScore">Initial Score</label>
                          <input type="number" id="complianceScore" value={newPatientScore} onChange={(e) => setNewPatientScore(e.target.value)} min="0" max="100" />
                      </div>
                      <div className="modal-footer">
                          <button type="button" onClick={() => setModalOpen(false)} className="modal-btn modal-btn-cancel">Cancel</button>
                          <button type="submit" className="modal-btn modal-btn-submit">Add Patient</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
      
      <div className="dashboard-container">
        <aside className="sidebar">
          <div className="flex flex-col justify-between h-full">
            <div className="sidebar-nav-section">
              <h1 className="sidebar-header">ReviveMotion</h1>
              <nav className="sidebar-nav-section">
                <NavLink onClick={() => setActiveView('dashboard')} active={activeView === 'dashboard'} icon={<svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M218.83,103.77l-80-75.48a1.14,1.14,0,0,1-.11-.11,16,16,0,0,0-21.53,0l-.11.11L37.17,103.77A16,16,0,0,0,32,115.55V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V160h32v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V115.55A16,16,0,0,0,218.83,103.77ZM208,208H160V160a16,16,0,0,0-16-16H112a16,16,0,0,0-16,16v48H48V115.55l.11-.1L128,40l79.9,75.43.11.1Z"></path></svg>} text="Dashboard" />
                <NavLink onClick={() => setActiveView('patients')} active={activeView === 'patients'} icon={<svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M164.47,195.63a8,8,0,0,1-6.7,12.37H10.23a8,8,0,0,1-6.7-12.37,95.83,95.83,0,0,1,47.22-37.71,60,60,0,1,1,66.5,0A95.83,95.83,0,0,1,164.47,195.63Zm87.91-.15a95.87,95.87,0,0,0-47.13-37.56A60,60,0,0,0,144.7,54.59a4,4,0,0,0-1.33,6A75.83,75.83,0,0,1,147,150.53a4,4,0,0,0,1.07,5.53,112.32,112.32,0,0,1,29.85,30.83,23.92,23.92,0,0,1,3.65,16.47,4,4,0,0,0,3.95,4.64h60.3a8,8,0,0,0,7.73-5.93A8.22,8.22,0,0,0,252.38,195.48Z"></path></svg>} text="Patients" />
                <NavLink onClick={() => setActiveView('exercises')} active={activeView === 'exercises'} icon={<svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M248,120h-8V88a16,16,0,0,0-16-16H208V64a16,16,0,0,0-16-16H168a16,16,0,0,0-16,16v56H104V64A16,16,0,0,0,88,48H64A16,16,0,0,0,48,64v8H32A16,16,0,0,0,16,88v32H8a8,8,0,0,0,0,16h8v32a16,16,0,0,0,16,16H48v8a16,16,0,0,0,16,16H88a16,16,0,0,0,16-16V136h48v56a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16v-8h16a16,16,0,0,0,16-16V136h8a8,8,0,0,0,0-16ZM32,168V88H48v80Zm56,24H64V64H88V192Zm104,0H168V64h24V175.82c0,.06,0,.12,0,.18s0,.12,0,.18V192Zm32-24H208V88h16Z"></path></svg>} text="Exercises" />
                <NavLink onClick={() => setActiveView('games')} active={activeView === 'games'} icon={<svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M176,112H152a8,8,0,0,1,0-16h24a8,8,0,0,1,0,16ZM104,96H96V88a8,8,0,0,0-16,0v8H72a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0v-8h8a8,8,0,0,0,0-16ZM241.48,200.65a36,36,0,0,1-54.94,4.81c-.12-.12-.24-.24-.35-.37L146.48,160h-37L69.81,205.09l-.35.37A36.08,36.08,0,0,1,44,216,36,36,0,0,1,8.56,173.75a.68.68,0,0,1,0-.14L24.93,89.52A59.88,59.88,0,0,1,83.89,40H172a60.08,60.08,0,0,1,59,49.25c0,.06,0,.12,0,.18l16.37,84.17a.68.68,0,0,1,0,.14A35.74,35.74,0,0,1,241.48,200.65ZM172,144a44,44,0,0,0,0-88H83.89A43.9,43.9,0,0,0,40.68,92.37l0,.13L24.3,176.59A20,20,0,0,0,58,194.3l41.92-47.59a8,8,0,0,1,6-2.71Zm59.7,32.59-8.74-45A60,60,0,0,1,172,160h-4.2L198,194.31a20.09,20.09,0,0,0,17.46,5.39,20,20,0,0,0,16.23-23.11Z"></path></svg>} text="Games" />
                <NavLink onClick={() => setActiveView('resources')} active={activeView === 'resources'} icon={<svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Z"></path></svg>} text="Resources" />
                <NavLink onClick={() => setActiveView('dataviz')} active={activeView === 'dataviz'} icon={<svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0v94.37L90.73,98a8,8,0,0,1,10.07-.38l58.81,44.11L218.73,90a8,8,0,1,1,10.54,12l-64,56a8,8,0,0,1-10.07.38L96.39,114.29,40,163.63V200H224A8,8,0,0,1,232,208Z"></path></svg>} text="Data Visualization" />
              </nav>
            </div>
            <div className="sidebar-footer">
              <button onClick={() => setModalOpen(true)} className="sidebar-button">
                <span>Add Patient</span>
              </button>
              <NavLink icon={<svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256"><path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216ZM48,184c7.7-13.24,16-43.92,16-80a64,64,0,1,1,128,0c0,36.05,8.28,66.73,16,80Z"></path></svg>} text="Notifications" />
            </div>
          </div>
        </aside>
        <main className="main-content">
          {renderView()}
        </main>
      </div>
    </>
  );
}

