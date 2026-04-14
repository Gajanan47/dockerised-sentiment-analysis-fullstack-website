import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function DocumentList() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loggedIn, setLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        setLoggedIn(!!token);

        const fetchDocuments = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/documents/all');
                setDocuments(response.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchDocuments();
    }, []);

    if (loading) {
        return <p>Loading consultations...</p>;
    }

    return (
        <div>
            <h2>Active Consultations</h2>
            <div className="document-list-container">
                {loggedIn ? (
                    documents.length > 0 ? (
                        documents.map(doc => (
                            <div key={doc.id} className="document-card">
                                <h3>{doc.title}</h3>
                                <p>{doc.description}</p>
                                <Link to={`/documents/${doc.id}`}>
                                    <button>View Details & Comment</button>
                                </Link>
                            </div>
                        ))
                    ) : (
                        <p>No active consultations at this time.</p>
                    )
                ) : (
                    <p>Please log in to view active consultations.</p>
                )}
            </div>
        </div>
    );
}

export default DocumentList;