import { useState } from 'react';
import Layout from '../components/Layout';
import { addSubject } from '../services/firestoreService';

export default function AddSubjectPage() {
  const [formData, setFormData] = useState({
    subjectName: '',
    facultyName: '',
    className: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setIsSubmitting(true);

    try {
      await addSubject(formData);
      setMessage('Subject added successfully.');
      setFormData({ subjectName: '', facultyName: '', className: '' });
    } catch (err) {
      setError('Could not add subject. Check Firestore permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout title="Add Subject">
      <div className="panel two-column-layout">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Subject Name
            <input name="subjectName" value={formData.subjectName} onChange={handleChange} placeholder="Cloud Computing" required />
          </label>
          <label>
            Faculty Name
            <input name="facultyName" value={formData.facultyName} onChange={handleChange} placeholder="Prof. XYZ" required />
          </label>
          <label>
            Class Name
            <input name="className" value={formData.className} onChange={handleChange} placeholder="TYIT A2" required />
          </label>

          {message ? <div className="success-box">{message}</div> : null}
          {error ? <div className="error-box">{error}</div> : null}

          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Add Subject'}
          </button>
        </form>

        <div className="helper-box tall-box">
          <h3>Suggested subjects</h3>
          <ul className="info-list">
            <li>Cloud Computing</li>
            <li>Web Programming</li>
            <li>Software Engineering</li>
            <li>Data Analytics</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
