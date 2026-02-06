import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { planApi } from '../services/api';

function PlanList() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await planApi.getAll();
        setPlans(res.data);
      } catch (err) {
        alert('Failed to load plans');
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this plan?')) return;
    try {
      await planApi.delete(id);
      setPlans(plans.filter((p) => p.id !== id));
    } catch (err) {
      alert('Failed to delete plan');
    }
  };

  if (loading) return <p className="text-center">Loading plans...</p>;

  if (plans.length === 0) {
    return (
      <div className="text-center py-5">
        <h4>No production plans found</h4>
        <p className="text-muted">Create your first plan to get started.</p>
        <Link to="/create" className="btn btn-primary">Create New Plan</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Production Plans</h2>
        <Link to="/create" className="btn btn-primary">
          <i className="fas fa-plus me-2"></i>Create New Plan
        </Link>
      </div>

      {/* Cards Grid */}
      <div className="row g-4">
        {plans.map((plan) => {
          // Get team size safely
          const teamSize = Array.isArray(plan.teamMemberIds)
            ? plan.teamMemberIds.length
            : 0;

          // Determine status color
          const statusColor =
            plan.status === 'IN_PROGRESS'
              ? 'warning'
              : plan.status === 'COMPLETED'
              ? 'success'
              : plan.status === 'CANCELLED'
              ? 'danger'
              : 'info';

          return (
            <div key={plan.id} className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm border-0">
                {/* Card Header - Status */}
                <div className={`card-header bg-${statusColor} text-white text-center`}>
                  <strong>{plan.status}</strong>
                </div>

                {/* Card Body */}
                <div className="card-body">
                  <h5 className="card-title">
                    Plan #{plan.id}
                  </h5>

                  <ul className="list-unstyled">
                    <li className="mb-2">
                      <strong>Responsible:</strong> {plan.responsable || 'N/A'}
                    </li>
                    <li className="mb-2">
                      <strong>Capacity:</strong> {plan.capacityPlanned || 0}
                    </li>
                    <li className="mb-2">
                      <strong>Team Size:</strong>{' '}
                      <span className="badge bg-primary">{teamSize}</span>
                    </li>
                  </ul>

                  {/* Charges */}
                  {Array.isArray(plan.chargesADeduire) && plan.chargesADeduire.length > 0 && (
                    <div className="mt-3">
                      <small className="text-muted">Charges:</small>
                      <div>
                        {plan.chargesADeduire.map((charge, i) => (
                          <span key={i} className="badge bg-secondary me-1 mb-1">
                            {charge}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Footer - Actions */}
                <div className="card-footer bg-white border-0 pt-0">
                  <div className="d-flex gap-2">
                    <Link
                      to={`/plan/${plan.id}`}
                      className="btn btn-sm btn-outline-primary flex-fill"
                      title="View Details"
                    >
                      <i className="fas fa-eye me-1"></i> View
                    </Link>
                    <Link
                      to={`/edit/${plan.id}`}
                      className="btn btn-sm btn-outline-secondary flex-fill"
                      title="Edit Plan"
                    >
                      <i className="fas fa-edit me-1"></i> Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="btn btn-sm btn-outline-danger flex-fill"
                      title="Delete Plan"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PlanList;