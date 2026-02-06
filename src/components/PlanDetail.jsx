import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { planApi, memberApi } from '../services/api';
import axios from 'axios';

function PlanDetail() {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const planRes = await planApi.getById(id);
        setPlan(planRes.data);
        const memberRes = await memberApi.getByPlanId(id);
        setMembers(memberRes.data);
      } catch (err) {
        console.error('Fetch error:', err);
        alert('Failed to load plan or members.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <p className="text-center fs-5 mt-4">Loading plan details...</p>;
  if (!plan) return <p className="text-center text-danger fs-5 mt-4">Plan not found.</p>;

  const handleAddMember = async (e) => {
    e.preventDefault();
    const name = e.target.name.value.trim();
    const activity = e.target.activity.value;

    if (!name) {
      setError('Name is required');
      return;
    }

    setFormLoading(true);
    setError('');

    try {
      await memberApi.add(id, name, activity);
      const res = await memberApi.getByPlanId(id);
      setMembers(res.data);
      e.target.reset();
    } catch (err) {
      console.error('Error adding member:', err);
      setError('Failed to add team member.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteMember = async (memberId) => {
    if (!window.confirm('Remove this team member?')) return;

    setDeleteLoading(memberId);

    try {
      await memberApi.delete(memberId);
      setMembers(members.filter(m => m.id !== memberId));
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Delete failed. Check console.');
    } finally {
      setDeleteLoading(null);
    }
  };

  // ✅ Add handleImportToPlan here
  const handleImportToPlan = async (e, planId) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`http://localhost:8080/api/plans/${planId}/members/import`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const res = await memberApi.getByPlanId(planId);
      setMembers(res.data);
      alert('Members imported and assigned to this plan!');
    } catch (err) {
      console.error('Import failed:', err);
      alert('Failed to import members.');
    } finally {
      e.target.value = null;
    }
  };

  // Status badge color
  const statusColor = {
    IN_PROGRESS: 'warning',
    COMPLETED: 'success',
    CANCELLED: 'danger'
  }[plan.status] || 'info';

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary">
          <i className="fas fa-clipboard-list me-2"></i>
          Plan Details
        </h2>
        <div>
          <Link to={`/edit/${id}`} className="btn btn-primary me-2 px-3">
            <i className="fas fa-edit me-1"></i> Edit Plan
          </Link>
          <Link to="/" className="btn btn-outline-secondary px-3">
            <i className="fas fa-arrow-left me-1"></i> Back
          </Link>
        </div>
      </div>

      <div className="row g-4">
        {/* Plan Info */}
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white border-0 pb-0">
              <h5 className="text-primary">
                <i className="fas fa-info-circle me-2"></i>
                Plan Info
              </h5>
            </div>
            <div className="card-body">
              <ul className="list-unstyled">
                <li className="mb-2"><strong>ID:</strong> {plan.id}</li>
                <li className="mb-2"><strong>Responsible:</strong> {plan.responsable}</li>
                <li className="mb-2">
                  <strong>Status:</strong>{' '}
                  <span className={`badge bg-${statusColor} px-3 py-2`}>
                    {plan.status}
                  </span>
                </li>
               <p><strong>Capacity Planned:</strong> {Number(plan.capacityPlanned).toFixed(1)}</p>
              </ul>
            </div>
          </div>
        </div>

        {/* Charges */}
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white border-0 pb-0">
              <h5 className="text-primary">
                <i className="fas fa-minus-circle me-2"></i>
                Charges à déduire
              </h5>
            </div>
            <div className="card-body">
              {plan.chargesADeduire && plan.chargesADeduire.length > 0 ? (
                <ul className="list-group">
                  {plan.chargesADeduire.map((charge, i) => (
                    <li key={i} className="list-group-item border-0 bg-light rounded mb-2">
                      {charge}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No charges defined.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Team Members */}
      <div className="mt-5">
        <h4 className="text-primary mb-4">
          <i className="fas fa-users me-2"></i>
          Team Members ({members.length})
        </h4>

        {/* Add Member Form */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body p-4">
            <h5 className="mb-3">
              <i className="fas fa-plus-circle text-success me-2"></i>
              Add New Team Member
            </h5>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleAddMember}>
              <div className="row g-3">
                <div className="col-md-5">
                  <input
                    type="text"
                    name="name"
                    className="form-control form-control-lg"
                    placeholder="Enter member name"
                  />
                </div>
                <div className="col-md-4">
                  <select
                    name="activity"
                    className="form-select form-select-lg"
                    defaultValue="DEV"
                  >
                    <option value="DEV">DEV</option>
                    <option value="QA">QA</option>
                    <option value="DEVOPS">DEVOPS</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <button
                    type="submit"
                    className="btn btn-success btn-lg w-100"
                    disabled={formLoading}
                  >
                    <i className={`fas fa-${formLoading ? 'spinner fa-spin' : 'user-plus'}`}></i>{' '}
                    {formLoading ? ' Adding...' : 'Add Member'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

{/* Import Members to This Plan */}
<div className="card p-4 mb-4">
  <h5>Import Members to This Plan</h5>
  <p className="text-muted">Upload an Excel file to add members to this plan.</p>

  <label className="btn btn-outline-primary">
    <i className="fas fa-file-upload me-1"></i>
    Import Members
    <input
      type="file"
      accept=".xlsx"
      onChange={(e) => handleImportToPlan(e, plan.id)}
      hidden
    />
  </label>
</div> 

        {/* Members Table */}
        {members.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Activity</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="fw-medium">{m.name}</td>
                    <td>
                      <span className="badge bg-primary px-3 py-2">{m.activity}</span>
                    </td>
                    <td className="text-end">
                      <button
                        onClick={() => handleDeleteMember(m.id)}
                        disabled={deleteLoading === m.id}
                        className="btn btn-sm btn-outline-danger px-3"
                      >
                        <i className={`fas fa-${deleteLoading === m.id ? 'spinner fa-spin' : 'trash'}`}></i>{' '}
                        {deleteLoading === m.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-4 bg-light rounded">
            <i className="fas fa-user-slash text-muted" style={{ fontSize: '3rem' }}></i>
            <p className="mt-3 text-muted fs-5">No team members assigned yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PlanDetail;