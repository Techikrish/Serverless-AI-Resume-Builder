import React from 'react';
import { FaArrowLeft, FaCheckCircle, FaExclamationTriangle, FaTimesCircle } from 'react-icons/fa';

function ATSAnalysis({ analysis, onBack }) {
  const getScoreColor = (score) => {
    if (score >= 80) return '#4caf50';
    if (score >= 60) return '#ff9800';
    return '#f44336';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div>
      <button onClick={onBack} className="btn btn-secondary" style={{ marginBottom: '30px' }}>
        <FaArrowLeft /> Back to Resume
      </button>

      {/* Overall Score Card */}
      <div className="ats-score-card">
        <h2>{analysis.overallScore || 0}</h2>
        <p style={{ fontSize: '1.2rem', marginBottom: '10px' }}>
          {getScoreLabel(analysis.overallScore || 0)}
        </p>
        {analysis.summary && (
          <p style={{ opacity: 0.9, marginTop: '15px' }}>{analysis.summary}</p>
        )}

        {/* Score Breakdown */}
        {analysis.scores && (
          <div className="score-breakdown">
            <div className="score-item">
              <h4>Keywords</h4>
              <div className="score">{analysis.scores.keywords || 0}</div>
            </div>
            <div className="score-item">
              <h4>Formatting</h4>
              <div className="score">{analysis.scores.formatting || 0}</div>
            </div>
            <div className="score-item">
              <h4>Content Quality</h4>
              <div className="score">{analysis.scores.content || 0}</div>
            </div>
          </div>
        )}
      </div>

      {/* Missing Keywords */}
      {analysis.missingKeywords && analysis.missingKeywords.length > 0 && (
        <div className="feedback-section">
          <h3>
            <FaExclamationTriangle style={{ color: '#ff9800' }} />
            Missing Keywords
          </h3>
          <p style={{ marginBottom: '15px', color: '#666' }}>
            Consider adding these keywords to improve your match with the job description:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {analysis.missingKeywords.map((keyword, index) => (
              <span key={index} style={{
                background: '#fff3cd',
                color: '#856404',
                padding: '8px 15px',
                borderRadius: '20px',
                fontSize: '0.9rem',
                border: '1px solid #ffeaa7'
              }}>
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Strengths */}
      {analysis.strengths && analysis.strengths.length > 0 && (
        <div className="feedback-section strengths">
          <h3>
            <FaCheckCircle style={{ color: '#4caf50' }} />
            Strengths
          </h3>
          <ul>
            {analysis.strengths.map((strength, index) => (
              <li key={index}>
                <strong>✓</strong> {strength}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {analysis.improvements && analysis.improvements.length > 0 && (
        <div className="feedback-section improvements">
          <h3>
            <FaExclamationTriangle style={{ color: '#ff9800' }} />
            Recommended Improvements
          </h3>
          <ul>
            {analysis.improvements.map((improvement, index) => (
              <li key={index}>
                <strong>→</strong> {improvement}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Red Flags */}
      {analysis.redFlags && analysis.redFlags.length > 0 && (
        <div className="feedback-section red-flags">
          <h3>
            <FaTimesCircle style={{ color: '#f44336' }} />
            ATS Red Flags
          </h3>
          <ul>
            {analysis.redFlags.map((flag, index) => (
              <li key={index}>
                <strong>!</strong> {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tips */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '25px',
        borderRadius: '10px',
        marginTop: '30px'
      }}>
        <h3 style={{ marginBottom: '15px' }}>💡 Pro Tips for ATS Success</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ marginBottom: '10px' }}>✓ Use standard section headers (Experience, Education, Skills)</li>
          <li style={{ marginBottom: '10px' }}>✓ Include exact keywords from the job description</li>
          <li style={{ marginBottom: '10px' }}>✓ Avoid images, tables, and complex formatting</li>
          <li style={{ marginBottom: '10px' }}>✓ Use bullet points for easy scanning</li>
          <li style={{ marginBottom: '10px' }}>✓ Include measurable achievements with numbers</li>
          <li>✓ Save as .docx or PDF for best compatibility</li>
        </ul>
      </div>
    </div>
  );
}

export default ATSAnalysis;
