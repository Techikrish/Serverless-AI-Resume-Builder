import React, { useState, useRef } from 'react';
import { FaDownload, FaChartLine, FaMagic, FaArrowLeft } from 'react-icons/fa';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

function ResumePreview({ resume, formData, onAnalyze, onOptimize, onBack, loading }) {
  const [jobDescription, setJobDescription] = useState('');
  const [showOptimizeOptions, setShowOptimizeOptions] = useState(false);
  const resumeRef = useRef(null);

  const downloadPDF = async () => {
    const element = resumeRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;
    const imgY = 0;

    pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
    pdf.save(`${formData.personalInfo.name.replace(/\s+/g, '_')}_Resume.pdf`);
  };

  const handleAnalyze = () => {
    const resumeText = formatResumeAsText(resume);
    onAnalyze(resumeText, jobDescription);
  };

  const handleOptimize = (type) => {
    const resumeText = formatResumeAsText(resume);
    onOptimize(resumeText, jobDescription, type);
    setShowOptimizeOptions(false);
  };

  const formatResumeAsText = (resume) => {
    let text = `${formData.personalInfo.name}\n`;
    text += `${formData.personalInfo.email} | ${formData.personalInfo.phone} | ${formData.personalInfo.location}\n\n`;
    
    if (resume.professionalSummary) {
      text += `PROFESSIONAL SUMMARY\n${resume.professionalSummary}\n\n`;
    }
    
    if (resume.skills && resume.skills.length > 0) {
      text += `SKILLS\n${resume.skills.join(', ')}\n\n`;
    }
    
    if (resume.workExperience && resume.workExperience.length > 0) {
      text += `WORK EXPERIENCE\n`;
      resume.workExperience.forEach(exp => {
        text += `${exp.title} at ${exp.company} (${exp.duration})\n`;
        if (exp.responsibilities) {
          exp.responsibilities.forEach(resp => {
            text += `- ${resp}\n`;
          });
        }
        text += '\n';
      });
    }
    
    if (resume.education && resume.education.length > 0) {
      text += `EDUCATION\n`;
      resume.education.forEach(edu => {
        text += `${edu.degree} in ${edu.field}\n`;
        text += `${edu.institution}, ${edu.year}\n\n`;
      });
    }
    
    return text;
  };

  return (
    <div>
      {/* Actions Bar */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <button onClick={onBack} className="btn btn-secondary">
          <FaArrowLeft /> Back to Edit
        </button>
        <button onClick={downloadPDF} className="btn btn-primary">
          <FaDownload /> Download PDF
        </button>
        <button 
          onClick={() => setShowOptimizeOptions(!showOptimizeOptions)} 
          className="btn btn-secondary"
        >
          <FaMagic /> Optimize
        </button>
      </div>

      {/* Optimize Options */}
      {showOptimizeOptions && (
        <div style={{
          background: '#f9f9f9',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '20px'
        }}>
          <h3 style={{ marginBottom: '15px' }}>Choose Optimization Type:</h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button 
              onClick={() => handleOptimize('general')} 
              className="btn btn-secondary"
              disabled={loading}
            >
              General Improvement
            </button>
            <button 
              onClick={() => handleOptimize('keywords')} 
              className="btn btn-secondary"
              disabled={loading}
            >
              Keyword Optimization
            </button>
            <button 
              onClick={() => handleOptimize('format')} 
              className="btn btn-secondary"
              disabled={loading}
            >
              ATS Format
            </button>
            <button 
              onClick={() => handleOptimize('impact')} 
              className="btn btn-secondary"
              disabled={loading}
            >
              Impact & Metrics
            </button>
          </div>
        </div>
      )}

      {/* Resume Preview */}
      <div ref={resumeRef} className="resume-preview">
        {/* Header */}
        <div className="resume-header">
          <h2>{formData.personalInfo.name}</h2>
          <p>{formData.personalInfo.email} | {formData.personalInfo.phone} | {formData.personalInfo.location}</p>
          <p style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: '10px' }}>{formData.jobTitle}</p>
        </div>

        {/* Professional Summary */}
        {resume.professionalSummary && (
          <div className="resume-section">
            <h3>Professional Summary</h3>
            <p>{resume.professionalSummary}</p>
          </div>
        )}

        {/* Skills */}
        {resume.skills && resume.skills.length > 0 && (
          <div className="resume-section">
            <h3>Skills</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {resume.skills.map((skill, index) => (
                <span key={index} style={{
                  background: '#f0f0f0',
                  padding: '5px 12px',
                  borderRadius: '5px',
                  fontSize: '0.9rem'
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Work Experience */}
        {resume.workExperience && resume.workExperience.length > 0 && (
          <div className="resume-section">
            <h3>Work Experience</h3>
            {resume.workExperience.map((exp, index) => (
              <div key={index} style={{ marginBottom: '20px' }}>
                <h4 style={{ color: '#333', marginBottom: '5px' }}>{exp.title}</h4>
                <p style={{ color: '#666', marginBottom: '10px' }}>
                  <strong>{exp.company}</strong> | {exp.duration}
                </p>
                {exp.responsibilities && (
                  <ul>
                    {exp.responsibilities.map((resp, i) => (
                      <li key={i}>{resp}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {resume.education && resume.education.length > 0 && (
          <div className="resume-section">
            <h3>Education</h3>
            {resume.education.map((edu, index) => (
              <div key={index} style={{ marginBottom: '15px' }}>
                <h4 style={{ color: '#333', marginBottom: '5px' }}>
                  {edu.degree} in {edu.field}
                </h4>
                <p style={{ color: '#666' }}>
                  {edu.institution}, {edu.year}
                  {edu.gpa && ` | GPA: ${edu.gpa}`}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Additional Sections */}
        {resume.additionalSections && (
          <>
            {resume.additionalSections.certifications && resume.additionalSections.certifications.length > 0 && (
              <div className="resume-section">
                <h3>Certifications</h3>
                <ul>
                  {resume.additionalSections.certifications.map((cert, i) => (
                    <li key={i}>{cert}</li>
                  ))}
                </ul>
              </div>
            )}
            {resume.additionalSections.projects && resume.additionalSections.projects.length > 0 && (
              <div className="resume-section">
                <h3>Projects</h3>
                <ul>
                  {resume.additionalSections.projects.map((project, i) => (
                    <li key={i}>{project}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      {/* ATS Analysis Section */}
      <div style={{
        background: '#f9f9f9',
        padding: '30px',
        borderRadius: '10px',
        marginTop: '30px'
      }}>
        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FaChartLine /> Get ATS Score & Analysis
        </h3>
        <div className="form-group">
          <label>Job Description (Optional - for better analysis)</label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here to get keyword match analysis..."
            rows="6"
          />
        </div>
        <button 
          onClick={handleAnalyze} 
          className="btn btn-primary"
          disabled={loading}
          style={{ marginTop: '15px' }}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Analyzing...
            </>
          ) : (
            <>
              <FaChartLine /> Analyze ATS Compatibility
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default ResumePreview;
