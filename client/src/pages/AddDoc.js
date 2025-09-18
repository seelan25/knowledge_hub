import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

const AddDoc = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (id) {
      const fetchDoc = async () => {
        try {
          setLoading(true);
          const res = await api.get(`/documents/${id}`);
          setForm({ title: res.data.title, content: res.data.content });
        } catch (err) {
          console.error("Error fetching document:", err);
          setErrors({ fetch: "Error loading document" });
        } finally {
          setLoading(false);
        }
      };
      fetchDoc();
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    if (!form.content.trim()) newErrors.content = "Content is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      if (id) {
        await api.put(`/documents/${id}`, form);
        alert("✅ Document updated successfully!");
      } else {
        await api.post("/documents", form);
        alert("✅ Document created successfully!");
      }
      navigate("/dashboard");
    } catch (err) {
      console.error("Error submitting document:", err.response || err.message);
      setErrors({ submit: "Error saving document" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow">
            <div className="card-header bg-secondary text-white">
              <h2 className="h4 mb-0">{id ? "Edit Document" : "Add New Document"}</h2>
            </div>
            
            <div className="card-body">
              {errors.fetch && (
                <div className="alert alert-danger" role="alert">
                  ❌ {errors.fetch}
                </div>
              )}
              
              {errors.submit && (
                <div className="alert alert-danger" role="alert">
                  ❌ {errors.submit}
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="title" className="form-label">
                    Title <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.title ? "is-invalid" : ""}`}
                    id="title"
                    name="title"
                    placeholder="Enter document title"
                    value={form.title}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  {errors.title && (
                    <div className="invalid-feedback">{errors.title}</div>
                  )}
                </div>
                
                <div className="mb-4">
                  <label htmlFor="content" className="form-label">
                    Content <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className={`form-control ${errors.content ? "is-invalid" : ""}`}
                    id="content"
                    name="content"
                    rows="8"
                    placeholder="Enter document content"
                    value={form.content}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  {errors.content && (
                    <div className="invalid-feedback">{errors.content}</div>
                  )}
                </div>
                
                <div className="d-flex justify-content-between">
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => navigate("/dashboard")}
                    disabled={loading}
                  >
                    <i className="bi bi-arrow-left me-2"></i>
                    Cancel
                  </button>
                  
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        {id ? "Updating..." : "Saving..."}
                      </>
                    ) : (
                      <>
                        <i className={`bi ${id ? "bi-check2" : "bi-plus"} me-2`}></i>
                        {id ? "Update Document" : "Save Document"}
                      </>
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

export default AddDoc;