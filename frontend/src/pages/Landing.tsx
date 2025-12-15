import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';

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
    category: "Treatment Alternatives",
    question: "A patient has cellulitis, allergic to penicillin-cephalosporins and clindamycin, what can be used?"
  },
  {
    category: "Research a Topic",
    question: "What are the latest advancements in gene therapy for Duchenne muscular dystrophy?"
  }
];

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [showAll, setShowAll] = useState(false);
  const displayedQuestions = showAll ? sampleQuestions : sampleQuestions.slice(0, 2);

  // Redirect to chat if already logged in
  useEffect(() => {
    if (!loading && user) {
      navigate('/chat', { replace: true });
    }
  }, [user, loading, navigate]);

  // Show nothing while checking auth to avoid flash
  if (loading) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white relative">
      <Header />
      <div className="min-h-screen flex items-center pt-16 sm:pt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 w-full">
          {/* Logo and Title */}
          <div className="text-center mb-8 animate-fade-in">
          <h1 className="font-semibold mb-4" style={{ fontSize: 'clamp(2rem, 5vw + 1rem, 4rem)' }}>CortxAI</h1>
          <p className="text-gray-600 max-w-2xl mx-auto" style={{ fontSize: 'clamp(0.875rem, 1vw + 0.5rem, 1rem)' }}>
            Clinical support tool for physicians, powered by AI models trained exclusively on peer-reviewed medical data and compliant with Indian guidelines
          </p>
        </div>

        {/* Sign In Button */}
        <div className="text-center mb-12 sm:mb-16 animate-fade-in-delay">
          <button
            onClick={() => navigate('/login')}
            className="bg-black text-white px-6 sm:px-8 py-3 sm:py-3.5 rounded-lg font-medium hover:bg-gray-800 active:scale-95 transition-all duration-300 inline-flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base w-full sm:w-auto max-w-xs mx-auto"
          >
            <span>→</span>
            Sign In to Get Started
          </button>
          <p className="text-xs sm:text-sm text-gray-600 mt-4">
            New to CortxAI?{' '}
            <button
              onClick={() => navigate('/signup')}
              className="text-black font-medium hover:underline"
            >
              Create an Account
            </button>
          </p>
        </div>

        {/* Sample Questions */}
        <div className="mb-8 animate-slide-up">
          <h2 className="text-xs font-semibold mb-8 text-center text-gray-500 tracking-wider">SAMPLE QUESTIONS</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-4xl mx-auto">
            {displayedQuestions.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-gray-400 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-gray-50">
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

        {/* Footer - Removed Create Account link, now above */}
        </div>
      </div>

    </div>
  );
};

export default Landing;
