import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import {
  buildAttendanceSummary,
  getAllAttendanceRecords,
  getAllStudents,
  getAllSubjects,
} from '../services/firestoreService';

export default function AttendanceReportsPage() {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({ className: '', subjectId: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [attendanceData, subjectData, studentData] = await Promise.all([
          getAllAttendanceRecords(),
          getAllSubjects(),
          getAllStudents(),
        ]);
        setAttendanceRecords(attendanceData);
        setSubjects(subjectData);
        setStudents(studentData);
      } catch (err) {
        setError('Could not load attendance reports.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const classes = useMemo(
    () => [...new Set(students.map((student) => student.className).filter(Boolean))].sort(),
    [students]
  );

  const reportRows = useMemo(() => {
    const baseSummary = buildAttendanceSummary(attendanceRecords, {
      className: filters.className,
      subjectId: filters.subjectId,
    });

    if (!filters.search.trim()) return baseSummary;

    const term = filters.search.trim().toLowerCase();
    return baseSummary.filter((row) => {
      const nameMatch = `${row.studentName}`.toLowerCase().includes(term);
      const rollMatch = `${row.rollNo}`.toLowerCase().includes(term);
      return nameMatch || rollMatch;
    });
  }, [attendanceRecords, filters]);

  const totals = useMemo(() => {
    const totalLectures = reportRows.reduce((sum, row) => sum + row.totalLectures, 0);
    const totalPresent = reportRows.reduce((sum, row) => sum + row.presentCount, 0);
    const overallPercentage = totalLectures ? ((totalPresent / totalLectures) * 100).toFixed(2) : '0.00';
    return {
      entries: reportRows.length,
      totalLectures,
      totalPresent,
      overallPercentage,
    };
  }, [reportRows]);

  const topRows = reportRows.slice(0, 5);

  return (
    <Layout title="Attendance Reports">
      <div className="panel">
        <div className="filter-grid">
          <label>
            Class Name
            <select
              value={filters.className}
              onChange={(event) => setFilters((prev) => ({ ...prev, className: event.target.value }))}
            >
              <option value="">All classes</option>
              {classes.map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
            </select>
          </label>

          <label>
            Subject
            <select
              value={filters.subjectId}
              onChange={(event) => setFilters((prev) => ({ ...prev, subjectId: event.target.value }))}
            >
              <option value="">All subjects</option>
              {subjects
                .filter((subject) => (filters.className ? subject.className === filters.className : true))
                .map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.subjectName} • {subject.className}
                  </option>
                ))}
            </select>
          </label>

          <label>
            Search Student
            <input
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              placeholder="Search by name or roll number"
            />
          </label>
        </div>
      </div>

      {error ? <div className="error-box">{error}</div> : null}

      <div className="stats-grid stats-grid-four">
        <div className="stat-card">
          <p className="stat-label">Report Rows</p>
          <h3 className="stat-number">{loading ? '...' : totals.entries}</h3>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Lectures</p>
          <h3 className="stat-number">{loading ? '...' : totals.totalLectures}</h3>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Present</p>
          <h3 className="stat-number">{loading ? '...' : totals.totalPresent}</h3>
        </div>
        <div className="stat-card">
          <p className="stat-label">Overall Attendance</p>
          <h3 className="stat-number">{loading ? '...' : `${totals.overallPercentage}%`}</h3>
        </div>
      </div>

      <div className="two-column-layout dashboard-layout">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Top Attendance Snapshot</h3>
              <p className="muted small">Highest attendance rows from the filtered report.</p>
            </div>
          </div>

          {topRows.length === 0 ? (
            <p className="muted">No report rows found for the selected filters.</p>
          ) : (
            <div className="progress-list">
              {[...topRows].sort((a, b) => Number(b.percentage) - Number(a.percentage)).map((row) => (
                <div key={row.key} className="progress-item">
                  <div className="progress-header">
                    <div>
                      <strong>{row.studentName}</strong>
                      <p className="muted small">{row.subjectName} • {row.className}</p>
                    </div>
                    <strong>{row.percentage}%</strong>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${row.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Professor Demo Points</h3>
              <p className="muted small">Use these talking points while presenting.</p>
            </div>
          </div>

          <ul className="info-list compact-list">
            <li>Role-based login is handled using Firebase Authentication.</li>
            <li>Subjects, students, and attendance are stored in Cloud Firestore.</li>
            <li>The system prevents duplicate attendance for the same student, subject, and date.</li>
            <li>Reports are generated dynamically from live cloud data.</li>
            <li>The project can be deployed using Firebase Hosting.</li>
          </ul>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Detailed Attendance Report</h3>
            <p className="muted small">Present count, absent count, total lectures, and percentage.</p>
          </div>
        </div>

        {loading ? <p className="muted">Loading report...</p> : null}
        {!loading && reportRows.length === 0 ? <p className="muted">No attendance data available for this filter.</p> : null}

        {reportRows.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No</th>
                  <th>Class</th>
                  <th>Subject</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Total</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {reportRows.map((row) => (
                  <tr key={row.key}>
                    <td>{row.studentName}</td>
                    <td>{row.rollNo}</td>
                    <td>{row.className}</td>
                    <td>{row.subjectName}</td>
                    <td>{row.presentCount}</td>
                    <td>{row.absentCount}</td>
                    <td>{row.totalLectures}</td>
                    <td>{row.percentage}%</td>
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
