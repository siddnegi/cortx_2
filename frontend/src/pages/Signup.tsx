import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_ENDPOINTS } from '../config/api';
import axios from 'axios';
import Header from '../components/Header';

const specialties = [
  'Cardiology',
  'Dermatology',
  'Emergency Medicine',
  'Endocrinology',
  'Gastroenterology',
  'General Practice',
  'Internal Medicine',
  'Neurology',
  'Obstetrics & Gynecology',
  'Oncology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Radiology',
  'Surgery',
  'Urology',
  'Other'
];

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { login, user, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    license_number: '',
    specialty: ''
  });
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Redirect to chat if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      navigate('/chat', { replace: true });
    }
  }, [user, authLoading, navigate]);

  // Show nothing while checking auth
  if (authLoading) {
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'specialty') {
      if (value === 'Other') {
        setShowCustomInput(true);
        setFormData(prev => ({ ...prev, [name]: '' }));
      } else {
        setShowCustomInput(false);
        setCustomSpecialty('');
        setFormData(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const finalSpecialty = showCustomInput && customSpecialty.trim() ? customSpecialty.trim() : formData.specialty;
      
      const signupData = {
        full_name: `${formData.first_name} ${formData.last_name}`.trim(),
        email: formData.email,
        specialty: finalSpecialty,
        license_number: formData.license_number,
        years_of_experience: 0,
        institution: '',
        country: 'India'
      };

      // Register user
      await axios.post(API_ENDPOINTS.signup, signupData);
      
      // Automatically send OTP for verification
      await axios.post(API_ENDPOINTS.sendOtp, { email: formData.email });
      setOtpSent(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(API_ENDPOINTS.verifyOtp, { 
        email: formData.email, 
        code: otp 
      });
      const { access_token, user } = response.data;
      
      // Auto-login the user
      login(access_token, user);
      setSuccess(true);
      
      // Redirect to chat
      setTimeout(() => navigate('/chat'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-md bg-white rounded-xl p-8 shadow-lg border border-gray-200 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold mb-2">Welcome to CortxAI!</h2>
            <p className="text-gray-600 mb-4">
              You're all set. Redirecting you to the chat...
            </p>
            <p className="text-sm text-gray-500">Please wait...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="min-h-screen flex items-center justify-center py-12 px-4 pt-20">
        <div className="max-w-md w-full bg-white rounded-xl p-6 sm:p-8 shadow-lg border border-gray-200 my-8"
        >
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">{otpSent ? 'Verify Your Email' : 'Doctor Registration'}</h1>
            <p className="text-sm sm:text-base text-gray-600">
              {otpSent 
                ? 'Enter the OTP sent to your email to complete registration' 
                : 'Create your CortxAI account to access medical research assistance'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {otpSent ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-900 mb-2">
                  Enter OTP
                </label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent text-center text-2xl tracking-widest"
                  placeholder="000000"
                  required
                  maxLength={6}
                  autoComplete="one-time-code"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Didn't receive the code?{' '}
                  <button type="button" onClick={handleSubmit} className="text-black font-medium hover:underline">
                    Resend OTP
                  </button>
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-900 mb-2">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  value={formData.first_name}
                  onChange={handleChange}
                  className="input-field"
                  autoComplete="given-name"
                  autoCapitalize="words"
                  required
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                />
              </div>
              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-900 mb-2">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="input-field"
                  autoComplete="family-name"
                  autoCapitalize="words"
                  required
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="input-field"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                required
                style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
              />
            </div>

            <div>
              <label htmlFor="license_number" className="block text-sm font-medium text-gray-900 mb-2">
                Medical Registration Number <span className="text-red-500">*</span>
              </label>
              <input
                id="license_number"
                name="license_number"
                type="text"
                value={formData.license_number}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g. NMC12345"
                autoComplete="off"
                autoCapitalize="characters"
                required
                style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
              />
            </div>

            <div>
              <label htmlFor="specialty" className="block text-sm font-medium text-gray-900 mb-2">
                Specialty <span className="text-red-500">*</span>
              </label>
              <select
                id="specialty"
                name="specialty"
                value={showCustomInput ? 'Other' : formData.specialty}
                onChange={handleChange}
                className="input-field"
                required={!showCustomInput}
                style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
              >
                <option value="">Select your specialty</option>
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
              
              {showCustomInput && (
                <input
                  type="text"
                  value={customSpecialty}
                  onChange={(e) => setCustomSpecialty(e.target.value)}
                  className="input-field mt-2"
                  placeholder="Enter your specialty"
                  autoComplete="off"
                  autoCapitalize="words"
                  required
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                />
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-base py-3"
              style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
            >
              {loading ? 'Registering...' : 'Register'}
            </button>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <button type="button" onClick={() => navigate('/login')} className="text-black font-medium hover:underline">
                  Log In
                </button>
              </p>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Signup;
