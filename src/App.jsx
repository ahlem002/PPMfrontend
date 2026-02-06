import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import PlanList from './components/PlanList';
import PlanForm from './components/PlanForm';
import PlanDetail from './components/PlanDetail';
import TeamMemberList from './components/TeamMemberList';
import Home from './components/Home';
import AddMemberForm from './components/AddMemberForm';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function App() {
  return (
    <Router>
      <div className="app">
        {/* ====== Navbar with Add Member next to Create Plan ====== */}
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm">
          <div className="container-fluid">
            {/* Brand */}
            <Link to="/" className="navbar-brand text-primary fw-bold">
              <i className="fas fa-industry"></i> MachinsTalks
            </Link>

            {/* Nav Links */}
            <div className="collapse navbar-collapse" id="navbarNav">
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <Link to="/plans" className="nav-link text-dark">
                    <i className="fas fa-list"></i> Plans
                  </Link>
                </li>
                <li className="nav-item">
                  <Link to="/members" className="nav-link text-dark">
                    <i className="fas fa-users"></i> Members
                  </Link>
                </li>
                <li className="nav-item">
                  <Link to="/create" className="nav-link text-dark">
                    <i className="fas fa-plus-circle"></i> Create Plan
                  </Link>
                </li>
                {/* Add Member Button - Right next to "Create Plan" */}
                <li className="nav-item">
                  <Link
                    to="/add-member"
                    className="nav-link text-dark"
                    style={{ fontWeight: '500', padding: '0.375rem 0.75rem' }}
                  >
                    <i className="fas fa-user-plus me-1"></i>
                    Add Member
                  </Link>
                </li>
              </ul>
            </div>

            {/* Mobile Toggler */}
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
          </div>
        </nav>

        {/* ====== Page Content ====== */}
        <div className="container py-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/plans" element={<PlanList />} />
            <Route path="/create" element={<PlanForm isEdit={false} />} />
            <Route path="/edit/:id" element={<PlanForm isEdit={true} />} />
            <Route path="/plan/:id" element={<PlanDetail />} />
            <Route path="/members" element={<TeamMemberList />} />
             <Route path="/add-member" element={<AddMemberForm />} /> 
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;