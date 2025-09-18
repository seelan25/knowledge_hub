

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';

const EditDoc = () => {
  const { id } = useParams(); // ✅ get id from URL
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch existing document
  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await API.get(`/documents/${id}`);
        setForm({ title: res.data.title, content: res.data.content });
      } catch (err) {
        console.error("Error fetching document:", err);
        setError("Could not fetch document");
      }
    };
    fetchDoc();
  }, [id]);

  // Update document
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await API.put(`/documents/${id}`, form);
      alert("✅ Document updated successfully!");
      navigate('/dashboard'); // go back to dashboard
    } catch (err) {
      console.error(err);
      setError("Error updating document");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="container mt-4 w-50">
      <div className="row justify-content-center align-content-center">
        <div className="col-md-8">
          <div className="card card-show">
            <div className="card-header bg-dark text-white">
              <center><h2 className="mb-0">Edit Document</h2></center>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  ❌ {error}
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="title" className="form-label">Title</label>
                  <input
                    type="text"
                    className="form-control"
                    id="title"
                    name="title"
                    placeholder="Enter document title"
                    value={form.title}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="mb-3">
                  <label htmlFor="content" className="form-label">Content</label>
                  <textarea
                    className="form-control"
                    id="content"
                    name="content"
                    rows="8"
                    placeholder="Enter document content"
                    value={form.content}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                  <button 
                    type="button" 
                    className="btn btn-secondary me-md-2"
                    onClick={() => navigate('/dashboard')}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Saving...
                      </>
                    ) : (
                      'Update Document'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditDoc;