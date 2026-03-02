import React, { useState } from 'react';
import { FaUser, FaBriefcase, FaGraduationCap, FaTools } from 'react-icons/fa';

function ResumeForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: ''
    },
    jobTitle: '',
    experienceLevel: 'mid',
    skills: [],
    experience: [],
    education: []
  });

  const [currentSkill, setCurrentSkill] = useState('');

  const handlePersonalInfoChange = (field, value) => {
    setFormData({
      ...formData,
      personalInfo: {
        ...formData.personalInfo,
        [field]: value
      }
    });
  };

  const addSkill = () => {
    if (currentSkill.trim()) {
      setFormData({
        ...formData,
        skills: [...formData.skills, currentSkill.trim()]
      });
      setCurrentSkill('');
    }
  };

  const removeSkill = (index) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((_, i) => i !== index)
    });
  };

  const addExperience = () => {
    setFormData({
      ...formData,
      experience: [
        ...formData.experience,
        {
          title: '',
          company: '',
          duration: '',
          description: ''
        }
      ]
    });
  };

  const updateExperience = (index, field, value) => {
    const updated = [...formData.experience];
    updated[index][field] = value;
    setFormData({ ...formData, experience: updated });
  };

  const removeExperience = (index) => {
    setFormData({
      ...formData,
      experience: formData.experience.filter((_, i) => i !== index)
    });
  };

  const addEducation = () => {
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        {
          degree: '',
          field: '',
          institution: '',
          year: ''
        }
      ]
    });
  };

  const updateEducation = (index, field, value) => {
    const updated = [...formData.education];
    updated[index][field] = value;
    setFormData({ ...formData, education: updated });
  };

  const removeEducation = (index) => {
    setFormData({
      ...formData,
      education: formData.education.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Personal Information */}
      <div className="form-section">
        <h2><FaUser /> Personal Information</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              required
              value={formData.personalInfo.name}
              onChange={(e) => handlePersonalInfoChange('name', e.target.value)}
              placeholder="John Doe"
            />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              required
              value={formData.personalInfo.email}
              onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
              placeholder="john@example.com"
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={formData.personalInfo.phone}
              onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
              placeholder="+1 (555) 123-4567"
            />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={formData.personalInfo.location}
              onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
              placeholder="San Francisco, CA"
            />
          </div>
        </div>
      </div>

      {/* Job Information */}
      <div className="form-section">
        <h2><FaBriefcase /> Target Position</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Job Title *</label>
            <input
              type="text"
              required
              value={formData.jobTitle}
              onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
              placeholder="e.g., Software Engineer, Data Analyst"
            />
          </div>
          <div className="form-group">
            <label>Experience Level *</label>
            <select
              required
              value={formData.experienceLevel}
              onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
            >
              <option value="entry">Entry Level (0-2 years)</option>
              <option value="mid">Mid Level (3-5 years)</option>
              <option value="senior">Senior Level (6-10 years)</option>
              <option value="lead">Lead/Principal (10+ years)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="form-section">
        <h2><FaTools /> Skills</h2>
        <div className="skills-input-group">
          <input
            type="text"
            value={currentSkill}
            onChange={(e) => setCurrentSkill(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            placeholder="Add a skill (e.g., Python, React, AWS)"
            style={{ flex: 1 }}
          />
          <button type="button" onClick={addSkill} className="btn btn-secondary">
            Add
          </button>
        </div>
        <div className="skills-tags">
          {formData.skills.map((skill, index) => (
            <div key={index} className="skill-tag">
              {skill}
              <button type="button" onClick={() => removeSkill(index)}>×</button>
            </div>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div className="form-section">
        <h2><FaBriefcase /> Work Experience</h2>
        {formData.experience.map((exp, index) => (
          <div key={index} className="list-item">
            <div className="form-row">
              <div className="form-group">
                <label>Job Title</label>
                <input
                  type="text"
                  value={exp.title}
                  onChange={(e) => updateExperience(index, 'title', e.target.value)}
                  placeholder="Senior Developer"
                />
              </div>
              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => updateExperience(index, 'company', e.target.value)}
                  placeholder="Tech Corp"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Duration</label>
              <input
                type="text"
                value={exp.duration}
                onChange={(e) => updateExperience(index, 'duration', e.target.value)}
                placeholder="Jan 2020 - Present"
              />
            </div>
            <div className="form-group">
              <label>Description (brief)</label>
              <textarea
                value={exp.description}
                onChange={(e) => updateExperience(index, 'description', e.target.value)}
                placeholder="Key responsibilities and achievements..."
              />
            </div>
            <button 
              type="button" 
              onClick={() => removeExperience(index)}
              className="btn btn-secondary"
              style={{ marginTop: '10px' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" onClick={addExperience} className="add-more-btn">
          + Add Work Experience
        </button>
      </div>

      {/* Education */}
      <div className="form-section">
        <h2><FaGraduationCap /> Education</h2>
        {formData.education.map((edu, index) => (
          <div key={index} className="list-item">
            <div className="form-row">
              <div className="form-group">
                <label>Degree</label>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                  placeholder="Bachelor of Science"
                />
              </div>
              <div className="form-group">
                <label>Field of Study</label>
                <input
                  type="text"
                  value={edu.field}
                  onChange={(e) => updateEducation(index, 'field', e.target.value)}
                  placeholder="Computer Science"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Institution</label>
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                  placeholder="University of Technology"
                />
              </div>
              <div className="form-group">
                <label>Year</label>
                <input
                  type="text"
                  value={edu.year}
                  onChange={(e) => updateEducation(index, 'year', e.target.value)}
                  placeholder="2020"
                />
              </div>
            </div>
            <button 
              type="button" 
              onClick={() => removeEducation(index)}
              className="btn btn-secondary"
              style={{ marginTop: '10px' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" onClick={addEducation} className="add-more-btn">
          + Add Education
        </button>
      </div>

      {/* Submit */}
      <div className="btn-group">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner"></span>
              Generating Resume...
            </>
          ) : (
            '🚀 Generate Resume with AI'
          )}
        </button>
      </div>
    </form>
  );
}

export default ResumeForm;
