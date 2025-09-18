

import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Dashboard() {
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const r = await API.get('/docs');
            setDocs(r.data);
        } catch (err) {
            console.error("Error fetching docs:", err);
        } finally {
            setLoading(false);
        }
    };

    const summarize = async (id) => {
        try {
            setProcessing({ ...processing, [id]: 'summarizing' });
            await API.post(`/docs/${id}/summarize`);
            await fetchDocuments();
        } catch (err) {
            console.error("Error summarizing:", err);
        } finally {
            setProcessing({ ...processing, [id]: null });
        }
    };

    const tags = async (id) => {
        try {
            setProcessing({ ...processing, [id]: 'tagging' });
            await API.post(`/docs/${id}/tags`);
            await fetchDocuments();
        } catch (err) {
            console.error("Error generating tags:", err);
        } finally {
            setProcessing({ ...processing, [id]: null });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this document?")) return;
        try {
            await API.delete(`/docs/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            setDocs(docs.filter(d => d._id !== id));
        } catch (err) {
            console.error("Error deleting document:", err);
            alert(err.response?.data?.message || "Failed to delete document");
        }
    };

    return (
        <div className="container-fluid py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1">Documents</h2>
                </div>

                <div>
                    <Link className="btn btn-primary me-2" to="/add">
                        <i className="bi bi-plus-circle me-1"></i>Add New
                    </Link>

                    <button
                        className="btn btn-outline-danger"
                        onClick={() => {
                            localStorage.removeItem("token"); // remove token
                            navigate("/"); // redirect to login
                        }}
                    >
                        <i className="bi bi-box-arrow-right me-1"></i> Logout
                    </button>
                </div>
            </div>

            <div className="row">
                <div className="col-md-8">
                    {/* <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">Documents</h2>
              {/* <p className="text-muted mb-0">Create, manage, and analyze your documents</p> 
            </div>
            <Link className="btn btn-primary" to="/add">
              <i className="bi bi-plus-circle me-1"></i>Add New
            </Link>
          </div> */}

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                            <p className="mt-2">Loading documents...</p>
                        </div>
                    ) : docs.length === 0 ? (
                        <div className="card">
                            <div className="card-body text-center py-5">
                                <i className="bi bi-file-text display-4 text-muted mb-3"></i>
                                <h5>No documents yet</h5>
                                <p className="text-muted">Get started by creating your first document</p>
                                <Link className="btn btn-primary mt-2" to="/add">
                                    Create Document
                                </Link>
                            </div>
                        </div>
                    ) : (
                        docs.map(d => (
                            <div key={d._id} className="card mb-3 position-relative">
                                <div className="position-absolute" style={{ top: '15px', right: '15px' }}>
                                    <button
                                        className="btn btn-sm btn-outline-secondary me-1"
                                        onClick={() => navigate(`/edit/${d._id}`)}
                                        title="Edit document"
                                    >
                                        <i className="bi bi-pencil"></i>
                                    </button>

                                </div>

                                <div className="card-body">
                                    <h5 className="card-title">{d.title}</h5>

                                    <p className="card-text text-muted">
                                        {d.summary || 'No summary available. Click "Summarize" to generate one.'}
                                    </p>

                                    <div className="mb-2">
                                        {(d.tags || []).length > 0 ? (
                                            d.tags.map(t => (
                                                <span key={t} className="badge bg-light text-dark border me-1 mb-1">
                                                    #{t}
                                                </span>
                                            ))
                                        ) : (
                                            <small className="text-muted">No tags yet. Click "Tags" to generate.</small>
                                        )}
                                    </div>

                                    <div className="d-flex justify-content-between align-items-center mt-3">
                                        <small className="text-muted">
                                            <i className="bi bi-person me-1"></i>
                                            {d.createdBy?.name || d.createdBy?.email}
                                        </small>
                                        {/* <small className="text-muted">
                      <i className="bi bi-clock me-1"></i>
                      {new Date(d.updatedAt || d.createdAt).toLocaleDateString()}
                    </small> */}
                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => handleDelete(d._id)}
                                            title="Delete document"
                                        >
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </div>

                                    <div className="mt-3">
                                        <button
                                            className="btn btn-sm btn-success me-2"
                                            onClick={() => summarize(d._id)}
                                            disabled={processing[d._id] === 'summarizing'}
                                        >
                                            {processing[d._id] === 'summarizing' ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                                                    Summarizing
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-card-text me-1"></i>Summarize
                                                </>
                                            )}
                                        </button>

                                        <button
                                            className="btn btn-sm btn-info"
                                            onClick={() => tags(d._id)}
                                            disabled={processing[d._id] === 'tagging'}
                                        >
                                            {processing[d._id] === 'tagging' ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                                                    Tagging
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-tag me-1"></i>Generate Tags
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="col-md-4">
                    <div className="sticky-top" style={{ top: '20px' }}>
                        <div className="card mb-4">
                            <div className="card-header bg-light">
                                <h5 className="mb-0">
                                    <i className="bi bi-activity me-2"></i>
                                    Recent Activity
                                </h5>
                            </div>
                            <div className="card-body p-0">
                                <ActivityFeed />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ActivityFeed component
function ActivityFeed() {
    const [acts, setActs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActivity();
    }, []);

    const fetchActivity = async () => {
        try {
            const r = await API.get('/docs');
            const sortedActs = (r.data || [])
                .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
                .slice(0, 5);
            setActs(sortedActs);
        } catch (e) {
            console.error("Error fetching activity:", e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center p-4">
                <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div>
            {acts.length > 0 ? (
                acts.map(a => (
                    <div key={a._id} className="p-3 border-bottom">
                        <div className="d-flex align-items-center">
                            <div className="flex-shrink-0">
                                <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                    <i className="bi bi-file-text text-white" style={{ fontSize: '0.8rem' }}></i>
                                </div>
                            </div>
                            <div className="flex-grow-1 ms-3">
                                <strong className="d-block">{a.title}</strong>
                                <small className="text-muted">
                                    Updated {new Date(a.updatedAt || a.createdAt).toLocaleString()}
                                </small>
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div className="p-3 text-center text-muted">
                    No recent activity
                </div>
            )}
        </div>
    );
}