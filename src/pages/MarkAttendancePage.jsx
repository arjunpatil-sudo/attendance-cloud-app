import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { getAllSubjects, getStudentsByClass, saveAttendanceRecords } from '../services/firestoreService';

function getToday() {
  const date = new Date();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export default function MarkAttendancePage() {
  const { user } = useAuth();
  const [className, setClassName] = useState('');
  const [date, setDate] = useState(getToday());
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [students, setStudents] = useState([]);
  const [statusMap, setStatusMap] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadSubjects() {
      try {
        const data = await getAllSubjects();
        setSubjects(data);
      } catch (err) {
        setError('Could not load subjects.');
      }
    }
    loadSubjects();
  }, []);

  const filteredSubjects = useMemo(
    () => subjects.filter((subject) => (className ? subject.className === className : true)),
    [subjects, className]
  );

  const loadStudents = async () => {
    setMessage('');
    setError('');
    setLoadingStudents(true);

    try {
      const data = await getStudentsByClass(className);
      setStudents(data);
      const initialStatus = {};
      data.forEach((student) => {
        initialStatus[student.uid] = 'Present';
      });
      setStatusMap(initialStatus);
    } catch (err) {
      setError('Could not load students. Make sure a Firestore composite index exists if prompted.');
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleStatusChange = (studentUid, nextStatus) => {
    setStatusMap((prev) => ({ ...prev, [studentUid]: nextStatus }));
  };

  const handleSubmit = async () => {
    if (!selectedSubjectId || students.length === 0) {
      setError('Select a subject and load students first.');
      return;
    }

    const subject = subjects.find((item) => item.id === selectedSubjectId);
    if (!subject) {
      setError('Selected subject not found.');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setError('');

    try {
      const records = students.map((student) => ({
        studentId: student.uid,
        studentName: student.name,
        rollNo: student.rollNo,
        subjectId: subject.id,
        subjectName: subject.subjectName,
        className,
        date,
        status: statusMap[student.uid] || 'Present',
        markedBy: user.uid,
      }));

      await saveAttendanceRecords(records);
      setMessage('Attendance saved successfully.');
    } catch (err) {
      setError(err?.message || 'Could not save attendance.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout title="Mark Attendance">
      <div className="panel form-grid">
        <label>
          Class Name
          <input value={className} onChange={(event) => setClassName(event.target.value)} placeholder="TYIT A2" />
        </label>

        <label>
          Date
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>

        <label>
          Subject
          <select value={selectedSubjectId} onChange={(event) => setSelectedSubjectId(event.target.value)}>
            <option value="">Select subject</option>
            {filteredSubjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.subjectName} - {subject.className}
              </option>
            ))}
          </select>
        </label>

        <button type="button" className="secondary-btn" onClick={loadStudents} disabled={!className || loadingStudents}>
          {loadingStudents ? 'Loading...' : 'Load Students'}
        </button>

        {message ? <div className="success-box">{message}</div> : null}
        {error ? <div className="error-box">{error}</div> : null}
      </div>

      <div className="panel">
        <h3>Student List</h3>
        {students.length === 0 ? (
          <p className="muted">No students loaded yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.uid}>
                    <td>{student.rollNo}</td>
                    <td>{student.name}</td>
                    <td>
                      <select
                        value={statusMap[student.uid] || 'Present'}
                        onChange={(event) => handleStatusChange(student.uid, event.target.value)}
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="toolbar-end">
          <button className="primary-btn" type="button" onClick={handleSubmit} disabled={isSubmitting || students.length === 0}>
            {isSubmitting ? 'Saving Attendance...' : 'Save Attendance'}
          </button>
        </div>
      </div>
    </Layout>
  );
}
