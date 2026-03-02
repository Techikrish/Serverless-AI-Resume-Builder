import React, { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import ATSAnalysis from './components/ATSAnalysis';
import './App.css';

// Update this with your API Gateway URL after deployment
const API_BASE_URL = process.env.REACT_APP_API_URL || 'YOUR_API_GATEWAY_URL';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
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
  const [generatedResume, setGeneratedResume] = useState(null);
  const [atsAnalysis, setAtsAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFormSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/generate-resume`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();
      
      if (result.success) {
        setGeneratedResume(result.resumeContent);
        setFormData(data);
        setCurrentStep(2);
        toast.success('Resume generated successfully!');
      } else {
        toast.error('Failed to generate resume');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeATS = async (resumeText, jobDescription) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/analyze-ats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText,
          jobDescription
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setAtsAnalysis(result.analysis);
        setCurrentStep(3);
        toast.success('ATS analysis complete!');
      } else {
        toast.error('Failed to analyze resume');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('An error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleOptimize = async (resumeText, jobDescription, optimizationType) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/optimize-resume`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
          optimizationType
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setGeneratedResume(result.optimizedContent);
        toast.success('Resume optimized successfully!');
      } else {
        toast.error('Failed to optimize resume');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('An error occurred during optimization.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <ToastContainer position="top-right" autoClose={3000} />
      
      <header className="app-header">
        <div className="container">
          <h1>🤖 AI Resume Builder</h1>
          <p className="tagline">Create ATS-Optimized Resumes in Minutes</p>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {/* Progress Steps */}
          <div className="progress-steps">
            <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
              <div className="step-number">1</div>
              <div className="step-label">Enter Info</div>
            </div>
            <div className="step-line"></div>
            <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
              <div className="step-number">2</div>
              <div className="step-label">Preview</div>
            </div>
            <div className="step-line"></div>
            <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
              <div className="step-number">3</div>
              <div className="step-label">ATS Analysis</div>
            </div>
          </div>

          {/* Step Content */}
          <div className="step-content">
            {currentStep === 1 && (
              <ResumeForm 
                onSubmit={handleFormSubmit}
                loading={loading}
              />
            )}

            {currentStep === 2 && generatedResume && (
              <ResumePreview 
                resume={generatedResume}
                formData={formData}
                onAnalyze={handleAnalyzeATS}
                onOptimize={handleOptimize}
                onBack={() => setCurrentStep(1)}
                loading={loading}
              />
            )}

            {currentStep === 3 && atsAnalysis && (
              <ATSAnalysis 
                analysis={atsAnalysis}
                onBack={() => setCurrentStep(2)}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>Built with AWS Lambda, Bedrock, and React • Serverless & Cost-Efficient</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
