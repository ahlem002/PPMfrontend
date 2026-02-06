import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { memberApi, planApi } from '../services/api';
import axios from 'axios';

function TeamMemberList() {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [assignModal, setAssignModal] = useState({
    show: false,
    memberId: null,
    selectedPlanId: ''
  });

  // Load members and plans
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [membersRes, plansRes] = await Promise.all([
          memberApi.getAll(),
          planApi.getAll()
        ]);
        setMembers(membersRes.data);
        setPlans(plansRes.data);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to load team members or plans.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Delete member
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this team member?')) return;
    try {
      await memberApi.delete(id);
      setMembers(members.filter(m => m.id !== id));
    } catch (err) {
      alert('Failed to delete member');
    }
  };

  // ✅ Open Assign Modal
  const openAssignModal = (memberId) => {
    setAssignModal({
      show: true,
      memberId,
      selectedPlanId: ''
    });
  };

  // ✅ Handle Plan Selection
  const handlePlanChange = (e) => {
    setAssignModal(prev => ({
      ...prev,
      selectedPlanId: e.target.value
    }));
  };

  // ✅ Assign Member to Plan
  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    const { memberId, selectedPlanId } = assignModal;

    if (!selectedPlanId) {
      alert('Please select a plan');
      return;
    }

    try {
      const member = members.find(m => m.id === memberId);
     await axios.put(
  `http://localhost:8080/api/members/${member.id}/assign-to-plan`,
  null,
  {
    params: { planId: selectedPlanId }
  }
);

      // ✅ Remove from list
      setMembers(prev => prev.filter(m => m.id !== memberId));
      closeAssignModal();
      alert('Member assigned successfully!');
    } catch (err) {
       console.error('Assign error:', err);
      alert('Failed to assign member');
    }
  };

  // ✅ Close Modal
  const closeAssignModal = () => {
    setAssignModal({ show: false, memberId: null, selectedPlanId: '' });
  };

  // ✅ Export Members to Excel
  const handleExport = () => {
    const link = document.createElement('a');
    link.href = 'http://localhost:8080/api/members/export';
    link.download = 'team_members_with_plan.xlsx';
    link.click();
  };

  // ✅ Import Members from Excel
  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:8080/api/members/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMembers(prev => [...prev, ...res.data]);
      alert(`${res.data.length} member(s) imported successfully!`);
    } catch (err) {
      alert('Failed to import members');
    } finally {
      e.target.value = null;
    }
  };

  if (loading) return <p className="text-center fs-5 mt-4">Loading team members...</p>;
  if (error) return <div className="alert alert-danger m-4">{error}</div>;

  // ✅ Group members by productionPlanId
  const groupedMembers = members.reduce((acc, member) => {
    const planId = member.productionPlanId || 'Unassigned';
    acc[planId] = acc[planId] || [];
    acc[planId].push(member);
    return acc;
  }, {});

  return (
    <>
      <div className="container py-4">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-primary">
            <i className="fas fa-users me-2"></i>
            All Team Members
          </h2>
          <div>
            <Link to="/" className="btn btn-outline-secondary me-2">
              <i className="fas fa-arrow-left me-1"></i> Back to Plans
            </Link>
            <Link to="/add-member" className="btn btn-primary">
              <i className="fas fa-user-plus me-1"></i> Add New Member
            </Link>
          </div>
        </div>

        {/* Import/Export */}
        <div className="mb-4 d-flex flex-wrap gap-2">
          <button onClick={handleExport} className="btn btn-outline-success">
            <i className="fas fa-file-excel me-1"></i> Export All
          </button>
          <label className="btn btn-outline-primary">
            <i className="fas fa-file-upload me-1"></i>
            Import Members
            <input type="file" accept=".xlsx" onChange={handleImport} hidden />
          </label>
        </div>

        {/* ✅ Grouped Members */}
        {Object.keys(groupedMembers).length === 0 ? (
          <div className="text-center py-5 bg-light rounded">
            <i className="fas fa-users-slash text-muted" style={{ fontSize: '2.5rem' }}></i>
            <p className="mt-3 text-muted fs-5">No team members found.</p>
          </div>
        ) : (
          Object.entries(groupedMembers).map(([planId, group]) => (
            <div key={planId} className="mb-5">
              <h4 className="text-primary border-bottom pb-2">
                {planId === 'Unassigned'
                  ? 'Unassigned Members'
                  : `Plan #${planId}`
                }
              </h4>
              <div className="row g-4">
                {group.map(member => (
                  <div key={member.id} className="col-md-6 col-lg-4">
                    <div className="card shadow-sm border-0 h-100">
                      <div className="card-body d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <h5 className="mb-0 text-dark">
                            <i className="fas fa-user me-2 text-primary"></i>
                            {member.name}
                          </h5>
                          <span className="badge bg-primary px-3 py-2">{member.activity}</span>
                        </div>

                        <div className="mb-3">
                          <p className="mb-1">
                            <strong>Member ID:</strong> {member.id}
                          </p>
                          {member.productionPlanId && (
                            <p className="mb-1">
                              <strong>Plan ID:</strong>{' '}
                              <span className="badge bg-info text-dark">
                                {member.productionPlanId}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="mt-auto">
                          {member.productionPlanId ? (
                            <span className="badge bg-success px-3 py-2">
                              Assigned to Plan #{member.productionPlanId}
                            </span>
                          ) : (
                            <button
                              onClick={() => openAssignModal(member.id)}
                              className="btn btn-sm btn-outline-primary w-100"
                            >
                              Assign to Plan
                            </button>
                          )}
                         <button
                              onClick={() => handleDelete(member.id)}
                              className="btn btn-sm btn-outline-danger"
                                >
                                 <i className="fas fa-trash"></i>
                                  </button>
                                   </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ✅ Assign to Plan Modal */}
      {assignModal.show && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Assign Member to Plan</h5>
                <button type="button" className="btn-close" onClick={closeAssignModal}></button>
              </div>
              <form onSubmit={handleAssignSubmit}>
                <div className="modal-body">
                  <p>Select a plan to assign this member:</p>
                  {plans.length === 0 ? (
                    <p className="text-muted">No plans available</p>
                  ) : (
                    <select
                      className="form-select"
                      value={assignModal.selectedPlanId}
                      onChange={handlePlanChange}
                      required
                    >
                      <option value="">-- Select Plan --</option>
                      {plans.map(plan => (
                        <option key={plan.id} value={plan.id}>
                          Plan #{plan.id} ({plan.responsable}) - {plan.status}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={closeAssignModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Assign
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default TeamMemberList;