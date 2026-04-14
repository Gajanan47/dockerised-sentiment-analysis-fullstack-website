import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import CommentForm from './CommentForm';
import AdminDocumentManager from './AdminDocumentManager';

ChartJS.register(ArcElement, Tooltip, Legend);

function Dashboard() {
  const [userRole, setUserRole] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('analysis'); // State to manage admin tabs
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAdminData = async (token) => {
      try {
        const response = await axios.get('http://localhost:5000/api/comments/all', {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        setComments(response.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
        if (err.response && err.response.status === 403) {
          navigate('/');
        }
      }
    };

    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token || !role) {
      navigate('/');
    } else {
      setUserRole(role);
      if (role === 'admin') {
        fetchAdminData(token);
      } else {
        setLoading(false);
      }
    }
  }, [navigate]);

  const sentimentData = comments.reduce((acc, comment) => {
    acc[comment.sentiment] = (acc[comment.sentiment] || 0) + 1;
    return acc;
  }, {});

  const labels = ['Positive', 'Negative', 'Neutral'];
  const dataCounts = labels.map((label) => sentimentData[label] || 0);

  const chartData = {
    labels: labels,
    datasets: [
      {
        data: dataCounts,
        backgroundColor: ['#4CAF50', '#F44336', '#FFEB3B'],
        hoverBackgroundColor: ['#66BB6A', '#EF5350', '#FFF176'],
      },
    ],
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="dashboard-container">
      <h2>Welcome to the eConsultation Dashboard</h2>
      {userRole === 'stakeholder' && (
        <div className="stakeholder-view">
          <CommentForm />
        </div>
      )}
      {userRole === 'admin' && (
        <div className="admin-view">
          <div className="admin-tabs">
            <button
              onClick={() => setActiveTab('analysis')}
              className={activeTab === 'analysis' ? 'active' : ''}
            >
              Analysis
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={activeTab === 'documents' ? 'active' : ''}
            >
              Document Management
            </button>
          </div>
          <hr />

          {activeTab === 'analysis' && (
            <div>
              <h3>Overall Feedback Analysis</h3>
              {comments.length > 0 ? (
                <div>
                  <div className="analysis-section">
                    <h4>Sentiment Analysis </h4>
                    <div style={{ width: '400px', margin: 'auto' }}>
                      <Pie data={chartData} />
                    </div>
                  </div>
                  <div className="analysis-section">
                    <h4>Comment Summaries</h4>
                    <div className="comment-list">
                      {comments.map((comment) => (
                        <div key={comment.id} className="comment-card">
                          <p>
                            <strong>Sentiment:</strong> {comment.sentiment}
                          </p>
                          <p>
                            <strong>Summary:</strong> {comment.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p>No comments have been submitted yet.</p>
              )}
            </div>
          )}

          {activeTab === 'documents' && <AdminDocumentManager />}
        </div>
      )}
    </div>
  );
}

export default Dashboard;