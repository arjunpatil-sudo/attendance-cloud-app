import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { getDashboardStats } from '../services/firestoreService';

const cards = [
  {
    title: 'Add Student',
    description: 'Create student profiles in Firestore and prepare login access.',
    link: '/admin/students',
  },
  {
    title: 'Add Subject',
    description: 'Store subject details class-wise for attendance mapping.',
    link: '/admin/subjects',
  },
  {
    title: 'Mark Attendance',
    description: 'Choose class and subject, then mark daily attendance.',
    link: '/admin/attendance',
  },
  {
    title: 'Attendance Reports',
    description: 'View present/absent counts and percentage subject-wise.',
    link: '/admin/reports',
  },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalSubjects: 0,
    totalAttendanceRecords: 0,
    todayAttendanceCount: 0,
    recentRecords: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        setError('Could not load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const statCards = useMemo(
    () => [
      { label: 'Total Students', value: stats.totalStudents },
      { label: 'Total Subjects', value: stats.totalSubjects },
      { label: 'Attendance Records', value: stats.totalAttendanceRecords },
      { label: "Today\'s Entries", value: stats.todayAttendanceCount },
    ],
    [stats]
  );

  return (
    <Layout title="Admin Dashboard">
      {error ? <div className="error-box">{error}</div> : null}

      <div className="stats-grid stats-grid-four">
        {statCards.map((card) => (
          <div className="stat-card" key={card.label}>
            <p className="stat-label">{card.label}</p>
            <h3 className="stat-number">{loading ? '...' : card.value}</h3>
          </div>
        ))}
      </div>

      <div className="two-column-layout dashboard-layout">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Project Snapshot</h3>
              <p className="muted small">This mini project uses cloud authentication, cloud database, and cloud hosting.</p>
            </div>
          </div>

          <div className="mini-grid">
            <div className="mini-card">
              <p className="mini-label">Cloud Model</p>
              <strong>SaaS on Public Cloud</strong>
            </div>
            <div className="mini-card">
              <p className="mini-label">Authentication</p>
              <strong>Firebase Auth</strong>
            </div>
            <div className="mini-card">
              <p className="mini-label">Database</p>
              <strong>Cloud Firestore</strong>
            </div>
            <div className="mini-card">
              <p className="mini-label">Role Access</p>
              <strong>Admin + Student</strong>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Attendance Activity</h3>
              <p className="muted small">Latest saved attendance records in Firestore.</p>
            </div>
          </div>

          {loading ? <p className="muted">Loading recent activity...</p> : null}
          {!loading && stats.recentRecords.length === 0 ? <p className="muted">No attendance records added yet.</p> : null}

          {stats.recentRecords.length > 0 ? (
            <div className="activity-list">
              {stats.recentRecords.map((record, index) => (
                <div className="activity-item" key={`${record.studentId}-${record.date}-${index}`}>
                  <div>
                    <strong>{record.studentName}</strong>
                    <p className="muted small">{record.subjectName} • {record.className}</p>
                  </div>
                  <div className="activity-meta">
                    <span className={record.status === 'Present' ? 'status-pill present' : 'status-pill absent'}>
                      {record.status}
                    </span>
                    <span className="muted small">{record.date}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="card-grid card-grid-four">
        {cards.map((card) => (
          <div className="feature-card" key={card.title}>
            <h3>{card.title}</h3>
            <p className="muted">{card.description}</p>
            <Link className="primary-btn inline-btn" to={card.link}>
              Open
            </Link>
          </div>
        ))}
      </div>
    </Layout>
  );
}
