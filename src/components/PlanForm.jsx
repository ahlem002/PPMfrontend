import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { planApi } from '../services/api';

const STATUS_OPTIONS = ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

function PlanForm({ isEdit = false }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    responsable: '',
    status: 'PLANNED',
    capacityPlanned: '',
    chargesADeduire: ['']
  });

  // Load data if editing
  useEffect(() => {
    if (isEdit) {
      const fetchPlan = async () => {
        try {
          const res = await planApi.getById(id);
          const plan = res.data;
          setFormData({
            responsable: plan.responsable,
            status: plan.status,
            capacityPlanned: plan.capacityPlanned,
            chargesADeduire: plan.chargesADeduire?.length ? plan.chargesADeduire : ['']
          });
        } catch (err) {
          alert('Failed to load plan');
          navigate('/');
        }
      };
      fetchPlan();
    }
  }, [isEdit, id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleChargeChange = (index, value) => {
    const charges = [...formData.chargesADeduire];
    charges[index] = value;
    setFormData(prev => ({ ...prev, chargesADeduire: charges }));
  };

  const addCharge = () => {
    setFormData(prev => ({ ...prev, chargesADeduire: [...prev.chargesADeduire, ''] }));
  };

  const removeCharge = (index) => {
    const charges = formData.chargesADeduire.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, chargesADeduire: charges }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      responsable: formData.responsable,
      status: formData.status,
      capacityPlanned: parseFloat(formData.capacityPlanned) || 0,
      chargesADeduire: formData.chargesADeduire.filter(c => c.trim() !== '')
    };

    try {
      if (isEdit) {
        await planApi.update(id, payload);
      } else {
        await planApi.create(payload);
      }
      navigate('/');
    } catch (err) {
      alert(`Failed to ${isEdit ? 'update' : 'create'} plan`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm border-0">
      <div className="card-header bg-white border-0 pb-0">
        <h3 className="mb-0">
          <i className={`fas fa-${isEdit ? 'edit' : 'plus'} me-2 text-primary`}></i>
          {isEdit ? 'Edit' : 'Create'} Production Plan
        </h3>
      </div>

      <div className="card-body">
        <form onSubmit={handleSubmit}>
          {/* Responsible */}
          <div className="mb-4">
            <label htmlFor="responsable" className="form-label">
              <i className="fas fa-user me-1 text-primary"></i> Responsible
            </label>
            <input
              type="text"
              id="responsable"
              name="responsable"
              className="form-control form-control-lg"
              value={formData.responsable}
              onChange={handleChange}
              placeholder="Enter responsible person"
              required
            />
          </div>

          {/* Status */}
          <div className="mb-4">
            <label htmlFor="status" className="form-label">
              <i className="fas fa-flag me-1 text-primary"></i> Status
            </label>
            <select
              id="status"
              name="status"
              className="form-select form-select-lg"
              value={formData.status}
              onChange={handleChange}
            >
              {STATUS_OPTIONS.map(status => (
                <option key={status} value={status}>
                  {status.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          {/* Capacity Planned */}
          <div className="mb-4">
            <label htmlFor="capacityPlanned" className="form-label">
              <i className="fas fa-tachometer-alt me-1 text-primary"></i> Capacity Planned
            </label>
            <input
              type="number"
              id="capacityPlanned"
              name="capacityPlanned"
              step="0.1"
              className="form-control form-select-lg"
              value={formData.capacityPlanned}
              onChange={handleChange}
              placeholder="e.g. 10.0"
              required
            />
          </div>

          {/* Charges à déduire */}
          <div className="mb-4">
            <label className="form-label">
              <i className="fas fa-minus-circle me-1 text-primary"></i> Charges à déduire
            </label>
            {formData.chargesADeduire.map((charge, index) => (
              <div key={index} className="input-group mb-2">
                <input
                  type="text"
                  className="form-control"
                  value={charge}
                  onChange={(e) => handleChargeChange(index, e.target.value)}
                  placeholder="e.g. Vacations, Training"
                />
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => removeCharge(index)}
                  disabled={formData.chargesADeduire.length === 1}
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={addCharge}
            >
              <i className="fas fa-plus me-1"></i> Add Charge
            </button>
          </div>

          {/* Submit Buttons */}
          <div className="d-flex gap-2 mt-4">
            <button
              type="submit"
              className="btn btn-primary btn-lg px-4"
              disabled={loading}
            >
              <i className={`fas fa-${loading ? 'spinner fa-spin' : 'save'}`}></i>{' '}
              {loading ? ' Saving...' : isEdit ? 'Update Plan' : 'Create Plan'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg px-4"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              <i className="fas fa-times"></i> Cancel
            </button>
          </div>
        </form>

        {/* Info Message */}
        <div className="mt-4 alert alert-light border border-primary bg-opacity-10 d-flex align-items-center">
          <i className="fas fa-info-circle text-primary me-3" style={{ fontSize: '1.5rem' }}></i>
          <div>
            <strong>Heads up!</strong> Team members can be added after the plan is created.
          </div>
        </div>
      </div>
    </div>
  );
}

export default PlanForm;