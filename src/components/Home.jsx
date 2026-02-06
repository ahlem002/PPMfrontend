import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

function Home() {
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch real data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all plans
        const planRes = await fetch('http://localhost:8081/api/plans');
        if (!planRes.ok) throw new Error('Failed to load plans');
        const planData = await planRes.json();

        // Fetch all members
        const memberRes = await fetch('http://localhost:8081/api/members');
        if (!memberRes.ok) throw new Error('Failed to load members');
        const memberData = await memberRes.json();

        setPlans(planData);
        setMembers(memberData);
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load data from server. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <p className="text-center mt-5">Loading dashboard...</p>;
  if (error) return <div className="alert alert-danger m-4">{error}</div>;

  // Compute real stats
  const totalPlans = plans.length;
  const completedPlans = plans.filter(p => p.status === 'COMPLETED').length;
  const inProgressPlans = plans.filter(p => p.status === 'IN_PROGRESS').length;
  const plannedPlans = plans.filter(p => p.status === 'PLANNED').length;
  const cancelledPlans = plans.filter(p => p.status === 'CANCELLED').length;

  const totalCapacity = plans.reduce((sum, p) => sum + (p.capacityPlanned || 0), 0);
  const totalMembers = members.length;

  // Bar Chart: Capacity by Plan
  const barData = {
    labels: plans.map(p => `#${p.id}`),
    datasets: [
      {
        label: 'Capacity Planned',
        data: plans.map(p => p.capacityPlanned),
        backgroundColor: '#0d6efd',
        borderRadius: 4,
      },
    ],
  };

 const barOptions = {
  responsive: true,
  plugins: {
    title: {
      display: true,
      text: '📊 Capacity by Plan',
      font: { size: 16, weight: 'bold' },
      padding: 20,
      color: '#212529'
    },
    legend: { display: false },
  },
  scales: {
    y: {
      beginAtZero: true,
      title: {
        display: true,
        text: 'Capacity Planned',
        font: { weight: 'bold' }
      }
    },
    x: {
      title: {
        display: true,
        text: 'Plan ID',
        font: { weight: 'bold' }
      }
    }
  }
};

  // Pie Chart: Plan Status Distribution
  const pieData = {
    labels: ['Completed', 'In Progress', 'Planned', 'Cancelled'],
    datasets: [
      {
        data: [completedPlans, inProgressPlans, plannedPlans, cancelledPlans],
        backgroundColor: ['#198754', '#ffc107', '#0dcaf0', '#dc3545'],
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      title: { display: true, text: 'Plan Status Distribution' },
    },
  };

  return (
    <div className="container py-5">
      {/* Hero */}
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold text-primary">
          <i className="fas fa-factory me-3"></i>
          Production Plan Dashboard
        </h1>
        <p className="text-muted">Live statistics from your production plans and team</p>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-5">
        <div className="col-md-2">
          <div className="card shadow-sm text-center p-3 border-0 bg-primary text-white">
            <h3>{totalPlans}</h3>
            <p className="mb-0 small">Total Plans</p>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center p-3 border-0 bg-success text-white">
            <h3>{completedPlans}</h3>
            <p className="mb-0 small">Completed</p>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center p-3 border-0 bg-warning text-dark">
            <h3>{inProgressPlans}</h3>
            <p className="mb-0 small">In Progress</p>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center p-3 border-0 bg-info text-white">
            <h3>{plannedPlans}</h3>
            <p className="mb-0 small">Planned</p>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center p-3 border-0 bg-danger text-white">
            <h3>{cancelledPlans}</h3>
            <p className="mb-0 small">Cancelled</p>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center p-3 border-0 bg-secondary text-white">
            <h3>{totalCapacity}</h3>
            <p className="mb-0 small">Total Capacity</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row g-5">
        <div className="col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <Pie data={pieData} options={pieOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-5 p-4 bg-light rounded">
        <h4>Team Summary</h4>
        <p>
          You have <strong>{totalMembers}</strong> team members assigned across all plans.
        </p>
        <div className="mt-3">
          <Link to="/plans" className="btn btn-primary me-3">
            View All Plans
          </Link>
          <Link to="/members" className="btn btn-outline-primary">
            Manage Team
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;