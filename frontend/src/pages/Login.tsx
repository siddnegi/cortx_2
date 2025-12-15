import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_ENDPOINTS } from '../config/api';
import axios from 'axios';
import Header from '../components/Header';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, user, loading: authLoading } = useAuth();
  
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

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

  React.useEffect(() => {
    let interval: number;
    if (otpSent && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, resendTimer]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post(API_ENDPOINTS.sendOtp, { email });
      setOtpSent(true);
      setResendTimer(30);
      setCanResend(false);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setLoading(true);

    try {
      await axios.post(API_ENDPOINTS.sendOtp, { email });
      setResendTimer(30);
      setCanResend(false);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(API_ENDPOINTS.verifyOtp, { email, code: otp });
      const { access_token, user } = response.data;
      
      login(access_token, user);
      navigate('/chat');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-12">
        <div className="max-w-md w-full bg-white rounded-xl p-6 sm:p-8 shadow-lg border border-gray-200"
        >
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-center">Sign In</h2>
          <p className="text-sm sm:text-base text-gray-600 mb-6 text-center">
            Enter your registered email to receive a one-time password
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp}>
              <div className="mb-6">
                <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    ✉
                  </span>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="doctor@example.com"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck="false"
                    required
                    style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full text-sm sm:text-base py-3 sm:py-3.5 mb-6 active:scale-95 transition-transform"
                style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
              >
                {loading ? 'Sending...' : 'Send OTP'}
              </button>

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <button onClick={() => navigate('/signup')} className="text-black font-medium hover:underline">
                    Register here
                  </button>
                </p>
              </div>
            </form>
          ) : (
            <>
              <button
                onClick={() => setOtpSent(false)}
                className="text-sm text-gray-600 hover:text-black mb-4 flex items-center gap-1"
              >
                ← Back
              </button>
              
              <p className="text-sm text-gray-600 mb-6">
                We've sent a 6-digit code to <strong>{email}</strong>
              </p>

              <form onSubmit={handleVerifyOtp}>
                <div className="mb-6">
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-center text-2xl tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                    autoComplete="one-time-code"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck="false"
                    required
                    style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full text-base py-3"
                  style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
                >
                  {loading ? 'Verifying...' : 'Verify & Sign In'}
                </button>
                
                <div className="mt-4 text-center">
                  {canResend ? (
                    <button
                      onClick={handleResendOtp}
                      disabled={loading}
                      className="text-sm text-black font-medium hover:underline disabled:opacity-50"
                      style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
                    >
                      Resend OTP
                    </button>
                  ) : (
                    <p className="text-sm text-gray-600">
                      Resend OTP in {resendTimer}s
                    </p>
                  )}
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
