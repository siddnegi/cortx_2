import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleLogoClick = () => {
    if (user) {
      // When logged in, go to chat and reset to new conversation
      // Using state to signal new chat window
      navigate('/chat', { state: { newChat: true } });
    } else {
      // When not logged in, go to home
      navigate('/');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
      <div className="px-4 sm:px-6 py-3 sm:py-4">
        <h1 
          onClick={handleLogoClick}
          className="text-lg sm:text-xl font-semibold text-gray-900 cursor-pointer hover:text-gray-700 transition-colors active:scale-95"
        >
          CortxAI
        </h1>
      </div>
    </header>
  );
};

export default Header;
