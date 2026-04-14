import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminDocumentManager() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [content, setContent] = useState('');
    const [documents, setDocuments] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const fetchDocuments = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/documents/all', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setDocuments(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const handleAddDocument = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            const response = await axios.post('http://localhost:5000/api/documents/add', { title, description, content }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setMessage(response.data.message);
            setError('');
            setTitle('');
            setDescription('');
            setContent('');
            fetchDocuments(); // Refresh the list
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add document.');
            setMessage('');
        }
    };

    const handleDeleteDocument = async (id) => {
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`http://localhost:5000/api/documents/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setMessage('Document deleted successfully!');
            fetchDocuments(); // Refresh the list
        } catch (err) {
            setError('Failed to delete document.');
        }
    };

    return (
        <div className="admin-manager-container">
            <h3>Add New Document</h3>
            <form onSubmit={handleAddDocument}>
                <input
                    type="text"
                    placeholder="Document Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
                <textarea
                    placeholder="Short Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="2"
                ></textarea>
                <textarea
                    placeholder="Full Document Content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows="10"
                    required
                ></textarea>
                <button type="submit">Add Document</button>
            </form>
            {message && <p className="success-msg">{message}</p>}
            {error && <p className="error-msg">{error}</p>}

            <hr />

            <h3>Existing Documents</h3>
            <div className="document-list">
                {documents.length > 0 ? (
                    documents.map(doc => (
                        <div key={doc.id} className="document-card">
                            <h4>{doc.title}</h4>
                            <p>{doc.description}</p>
                            <button onClick={() => handleDeleteDocument(doc.id)} className="delete-btn">Delete</button>
                        </div>
                    ))
                ) : (
                    <p>No documents found.</p>
                )}
            </div>
        </div>
    );
}

export default AdminDocumentManager;