import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import CommentForm from './CommentForm';

function DocumentDetail() {
    const { id } = useParams();
    const [document, setDocument] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggedIn, setLoggedIn] = useState(false);

    useEffect(() => {
        const fetchDocument = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/documents/${id}`);
                setDocument(response.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        setLoggedIn(!!localStorage.getItem('token'));
        fetchDocument();
    }, [id]);

    if (loading) {
        return <p>Loading document...</p>;
    }

    if (!document) {
        return <p>Document not found.</p>;
    }

    return (
        <div className="document-detail-container">
            <h2>{document.title}</h2>
            <p><strong>Published:</strong> {new Date(document.published_at).toLocaleDateString()}</p>
            <div className="document-content">
                {document.content.split('\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </div>
            
            <hr />
            
            {loggedIn ? (
                <div className="comment-section">
                    <h3>Submit Your Comment</h3>
                    <CommentForm />
                </div>
            ) : (
                <p>Please log in to submit a comment.</p>
            )}
        </div>
    );
}

export default DocumentDetail;