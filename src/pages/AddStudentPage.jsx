import { useState } from 'react';
import Layout from '../components/Layout';
import { addStudentProfile } from '../services/firestoreService';

export default function AddStudentPage() {
  const [formData, setFormData] = useState({
    uid: '',
    name: '',
    email: '',
    rollNo: '',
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
      await addStudentProfile(formData);
      setMessage('Student profile added successfully.');
      setFormData({ uid: '', name: '', email: '', rollNo: '', className: '' });
    } catch (err) {
      setError('Could not add student profile. Check the UID and Firestore permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout title="Add Student">
      <div className="panel two-column-layout">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Firebase Auth UID
            <input name="uid" value={formData.uid} onChange={handleChange} placeholder="Paste student auth UID" required />
          </label>
          <label>
            Student Name
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Arjun Patil" required />
          </label>
          <label>
            Email
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="student@example.com" required />
          </label>
          <label>
            Roll Number
            <input name="rollNo" value={formData.rollNo} onChange={handleChange} placeholder="16010423121" required />
          </label>
          <label>
            Class Name
            <input name="className" value={formData.className} onChange={handleChange} placeholder="TYIT A2" required />
          </label>

          {message ? <div className="success-box">{message}</div> : null}
          {error ? <div className="error-box">{error}</div> : null}

          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Add Student'}
          </button>
        </form>

        <div className="helper-box tall-box">
          <h3>How to use this page</h3>
          <ol className="info-list">
            <li>Create the student email account in Firebase Authentication.</li>
            <li>Copy that student account UID from Firebase Console.</li>
            <li>Paste the UID here and save the profile.</li>
            <li>The student can then login and view attendance.</li>
          </ol>
        </div>
      </div>
    </Layout>
  );
}
