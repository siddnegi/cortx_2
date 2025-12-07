import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';

interface SampleQuestion {
  category: string;
  question: string;
}

const sampleQuestions: SampleQuestion[] = [
  {
    category: "Drug Interactions",
    question: "Evaluate drug interactions for a patient taking ritonavir, rosuvastatin, and considering CYP3A4 inhibition"
  },
  {
    category: "Drug Dosing",
    question: "Dosing adjustment for cefiderocol in patients with severe renal impairment?"
  },
  {
    category: "Guidelines",
    question: "Summarize the AHA/ACC guidelines for managing hypertension in patients with chronic kidney disease"
  },
  {
    category: "Treatment Options",
    question: "How can recurrent Clostridioides difficile infection be treated after multiple antibiotic failures?"
  },
  {
    category: "Drug Side Effects",
    question: "What are the known side effects of apixaban particularly in elderly patients or those with kidney impairment?"
  },
  {
    category: "Labs to Consider",
    question: "What laboratory tests should I order in an acute heart failure exacerbation?"
  },
  {
    category: "Pop-Science",
    question: "Do GLP-1 agonists provide renal benefits for diabetic patients?"
  },
  {
    category: "NEET PG / SS Exam",
    question: "Which pathogen is the most likely cause of meningitis in a 32-year-old woman with fever, headache, and CSF showing elevated protein, low..."
  },
  {
    category: "Tough Questions",
    question: "What are the key factors to consider when selecting between immunotherapy and targeted therapy for a patient with metastatic melanoma and BRAF..."
  },
  {
    category: "Quick Fact",
    question: "Indication high dose atorvastatin"
  },
  {
    category: "Research a Topic",
    question: "What are the latest advancements in gene therapy for Duchenne muscular dystrophy?"
  },
  {
    category: "Quick Curiosity Groups",
    question: "In patients who present to the ER with AF RVR, in which the EF is not known, when to avoid diltiazem?"
  },
  {
    category: "Treatment Alternatives",
    question: "A patient has cellulitis, allergic to penicillin-cephalosporins and clindamycin, what can be used?"
  },
  {
    category: "Ask for Evidence",
    question: "What evidence exists for choline supplementation during pregnancy?"
  },
  {
    category: "Primary Evidence",
    question: "What is the primary evidence supporting the use of metformin as a first-line treatment for type 2 diabetes?"
  },
  {
    category: "Construct a Workup",
    question: "Line lab workup for chronic kidney disease stage 3b"
  }
];

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const displayedQuestions = showAll ? sampleQuestions : sampleQuestions.slice(0, 4);

  return (
    <div className="min-h-screen bg-white relative">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4">cortx.ai</h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm">
            Clinical support tool for physicians, powered by AI models trained exclusively on peer-reviewed medical data and compliant with Indian guidelines
          </p>
        </div>

        {/* Sign In Button */}
        <div className="text-center mb-16">
          <button
            onClick={() => setShowLogin(true)}
            className="bg-black text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2"
          >
            <span>→</span>
            Sign In to Get Started
          </button>
        </div>

        {/* Sample Questions */}
        <div className="mb-8">
          <h2 className="text-xs font-semibold mb-8 text-center text-gray-500 tracking-wider">SAMPLE QUESTIONS</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-4xl mx-auto">
            {displayedQuestions.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-gray-400 transition-colors cursor-pointer bg-gray-50">
                <div className="text-xs text-gray-500 mb-2 font-medium">{item.category}</div>
                <div className="text-sm text-gray-900 leading-relaxed">{item.question}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Show More/Less Button */}
        <div className="text-center mb-16">
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-sm text-gray-600 hover:text-black inline-flex items-center gap-1"
          >
            {showAll ? 'Show Less' : 'Show More'} {showAll ? '↑' : '↓'}
          </button>
        </div>

        {/* Footer */}
        <div className="text-center border-t border-gray-200 pt-8">
          <p className="text-sm text-gray-600">
            New to CortxAI?{' '}
            <button
              onClick={() => setShowSignup(true)}
              className="text-black font-medium hover:underline"
            >
              Create an Account
            </button>
          </p>
        </div>
      </div>

      {/* Login Modal Overlay */}
      {showLogin && (
        <Login onClose={() => setShowLogin(false)} onSwitchToSignup={() => { setShowLogin(false); setShowSignup(true); }} />
      )}

      {/* Signup Modal Overlay */}
      {showSignup && (
        <Signup onClose={() => setShowSignup(false)} onSwitchToLogin={() => { setShowSignup(false); setShowLogin(true); }} />
      )}
    </div>
  );
};

export default Landing;
