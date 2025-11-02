import { useState, useEffect } from 'react';
import './App.css';

// HARDCODED API URL
const API_URL = 'http://localhost:5000/api/contacts';

function App() {
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch all contacts
  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      const data = await response.json();
      setContacts(data);
      setError('');
    } catch (err) {
      setError('Failed to fetch contacts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Handle form input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Create or Update contact
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.phone) {
      setError('All fields are required');
      return;
    }

    try {
      setLoading(true);
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setFormData({ name: '', email: '', phone: '' });
        setEditingId(null);
        fetchContacts();
        setError('');
      } else {
        setError('Failed to save contact');
      }
    } catch (err) {
      setError('Error saving contact');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Edit contact
  const handleEdit = (contact) => {
    setFormData({ name: contact.name, email: contact.email, phone: contact.phone });
    setEditingId(contact.id);
  };

  // Delete contact
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      
      if (response.ok) {
        fetchContacts();
        setError('');
      } else {
        setError('Failed to delete contact');
      }
    } catch (err) {
      setError('Error deleting contact');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Cancel edit
  const handleCancel = () => {
    setFormData({ name: '', email: '', phone: '' });
    setEditingId(null);
  };

  return (
    <div className="app">
      <h1>📇 Contact Management</h1>

      {error && <div className="error">{error}</div>}

      <div className="form-container">
        <h2>{editingId ? 'Edit Contact' : 'Add New Contact'}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone"
            value={formData.phone}
            onChange={handleChange}
            required
          />
          <div className="button-group">
            <button type="submit" disabled={loading}>
              {editingId ? '✏️ Update' : '➕ Add'} Contact
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} className="cancel-btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="contacts-container">
        <h2>Contact List ({contacts.length})</h2>
        {loading && <p>Loading...</p>}
        {contacts.length === 0 && !loading ? (
          <p className="no-contacts">No contacts yet. Add your first contact!</p>
        ) : (
          <div className="contacts-grid">
            {contacts.map((contact) => (
              <div key={contact.id} className="contact-card">
                <h3>{contact.name}</h3>
                <p>📧 {contact.email}</p>
                <p>📱 {contact.phone}</p>
                <div className="card-actions">
                  <button onClick={() => handleEdit(contact)} className="edit-btn">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(contact.id)} className="delete-btn">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
