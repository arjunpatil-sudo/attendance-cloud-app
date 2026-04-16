import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { getAttendanceByStudent } from '../services/firestoreService';

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAttendance() {
      try {
        const data = await getAttendanceByStudent(user.uid);
        setRecords(data);
      } catch (err) {
        setError('Could not load attendance.');
      } finally {
        setLoading(false);
      }
    }

    loadAttendance();
  }, [user.uid]);

  const attendanceSummary = useMemo(() => {
    const total = records.length;
    const present = records.filter((record) => record.status === 'Present').length;
    const percentage = total ? ((present / total) * 100).toFixed(2) : '0.00';

    const subjectMap = new Map();
    records.forEach((record) => {
      if (!subjectMap.has(record.subjectId)) {
        subjectMap.set(record.subjectId, {
          subjectId: record.subjectId,
          subjectName: record.subjectName,
          total: 0,
          present: 0,
        });
      }
      const item = subjectMap.get(record.subjectId);
      item.total += 1;
      if (record.status === 'Present') item.present += 1;
    });

    const subjectBreakdown = [...subjectMap.values()].map((item) => ({
      ...item,
      percentage: item.total ? ((item.present / item.total) * 100).toFixed(2) : '0.00',
    }));

    return { total, present, percentage, subjectBreakdown };
  }, [records]);

  return (
    <Layout title="Student Dashboard">
      <div className="stats-grid stats-grid-four">
        <div className="stat-card">
          <p className="stat-label">Student</p>
          <h3 className="stat-number small-number">{profile?.name}</h3>
        </div>
        <div className="stat-card">
          <p className="stat-label">Class</p>
          <h3 className="stat-number small-number">{profile?.className}</h3>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Lectures</p>
          <h3 className="stat-number">{attendanceSummary.total}</h3>
        </div>
        <div className="stat-card">
          <p className="stat-label">Attendance %</p>
          <h3 className="stat-number">{attendanceSummary.percentage}%</h3>
        </div>
      </div>

      <div className="two-column-layout dashboard-layout">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Attendance Overview</h3>
              <p className="muted small">Present lectures versus total lectures.</p>
            </div>
          </div>

          <div className="progress-item large-progress-item">
            <div className="progress-header">
              <strong>Overall Attendance</strong>
              <strong>{attendanceSummary.percentage}%</strong>
            </div>
            <div className="progress-bar-track large-track">
              <div className="progress-bar-fill" style={{ width: `${attendanceSummary.percentage}%` }} />
            </div>
            <p className="muted small">Present: {attendanceSummary.present} / {attendanceSummary.total}</p>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Subject-wise Percentage</h3>
              <p className="muted small">Useful for student demo and viva explanation.</p>
            </div>
          </div>

          {attendanceSummary.subjectBreakdown.length === 0 ? (
            <p className="muted">No subject-wise data available yet.</p>
          ) : (
            <div className="progress-list">
              {attendanceSummary.subjectBreakdown.map((item) => (
                <div key={item.subjectId} className="progress-item">
                  <div className="progress-header">
                    <div>
                      <strong>{item.subjectName}</strong>
                      <p className="muted small">Present {item.present} out of {item.total}</p>
                    </div>
                    <strong>{item.percentage}%</strong>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${item.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <h3>Attendance Records</h3>
        {loading ? <p className="muted">Loading attendance...</p> : null}
        {error ? <div className="error-box">{error}</div> : null}
        {!loading && records.length === 0 ? <p className="muted">No attendance records found yet.</p> : null}

        {records.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.date}</td>
                    <td>{record.subjectName}</td>
                    <td>
                      <span className={record.status === 'Present' ? 'status-pill present' : 'status-pill absent'}>
                        {record.status}
                      </span>
                    </td>
                    <td>{record.className}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
