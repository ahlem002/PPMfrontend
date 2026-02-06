import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { planApi, memberApi } from '../services/api';

function AddMemberForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [plans, setPlans] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    activity: 'DEV',
    planId: ''
  });

  // Load all plans for dropdown
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await planApi.getAll();
        setPlans(res.data);
      } catch (err) {
        setError('Failed to load plans. Is the backend running?');
      }
    };
    fetchPlans();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, activity, planId } = formData;
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (!planId) {
      setError('Please select a plan');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Add member to plan
      await memberApi.add(planId, name, activity);

      // Success!
      alert('Team member added successfully!');
      navigate('/members'); // Or stay? Your choice
    } catch (err) {
      console.error('Add member error:', err);
      setError('Failed to add member. Check backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="fas fa-user-plus text-primary me-2"></i>
          Add New Team Member
        </h2>
        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate(-1)}
        >
          <i className="fas fa-arrow-left me-1"></i> Back
        </button>
      </div>

      {/* Form Card */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-4">
              {/* Name */}
              <div className="col-md-6">
                <label htmlFor="name" className="form-label">
                  <i className="fas fa-user me-1 text-primary"></i> Member Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-control form-control-lg"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              {/* Activity */}
              <div className="col-md-6">
                <label htmlFor="activity" className="form-label">
                  <i className="fas fa-briefcase me-1 text-primary"></i> Activity
                </label>
                <select
                  id="activity"
                  name="activity"
                  className="form-select form-select-lg"
                  value={formData.activity}
                  onChange={handleChange}
                >
                  <option value="DEV">DEV (Development)</option>
                  <option value="QA">QA (Quality Assurance)</option>
                  <option value="DEVOPS">DEVOPS (DevOps Engineer)</option>
                </select>
              </div>

              {/* Plan Selection */}
              <div className="col-12">
                <label htmlFor="planId" className="form-label">
                  <i className="fas fa-project-diagram me-1 text-primary"></i> Assign to Plan
                </label>
                {plans.length === 0 ? (
                  <p className="text-muted">No plans available. Create one first.</p>
                ) : (
                  <select
                    id="planId"
                    name="planId"
                    className="form-select form-select-lg"
                    value={formData.planId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a plan...</option>
                    {plans.map(plan => (
                      <option key={plan.id} value={plan.id}>
                        Plan #{plan.id} - {plan.responsable} ({plan.status})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary btn-lg px-4"
                disabled={loading || plans.length === 0}
              >
                <i className={`fas fa-${loading ? 'spinner fa-spin' : 'save'}`}></i>{' '}
                {loading ? ' Saving...' : 'Add Member'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg px-4"
                onClick={() => navigate('/')}
                disabled={loading}
              >
                <i className="fas fa-home me-1"></i> Home
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-4 p-3 bg-light rounded">
        <h6><i className="fas fa-info-circle text-primary me-2"></i> Note</h6>
        <p className="mb-0">
          The new member will be linked directly to the selected production plan.
        </p>
      </div>
    </div>
  );
}

export default AddMemberForm;