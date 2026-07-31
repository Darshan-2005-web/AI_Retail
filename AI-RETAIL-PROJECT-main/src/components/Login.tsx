import React, { useEffect } from 'react';
import { signInWithGoogle } from '../firebase';
import { TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      navigate('/admin');
    }
  }, [currentUser, navigate]);

  return (
    <div className="min-h-screen bg-[#fcfbf9] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-[#2c241b] rounded-2xl flex items-center justify-center shadow-lg shadow-[#2c241b]/20">
            <TrendingUp size={32} className="text-[#f4ebe1]" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-serif font-medium text-[#2c241b]">
          Sign in to RetailAI
        </h2>
        <p className="mt-2 text-center text-sm text-[#6b5b4b] font-light">
          Predictive Intelligence for Premium Retail
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-[#2c241b]/5 sm:rounded-2xl sm:px-10 border border-[#e6d5c3]">
          <button
            onClick={signInWithGoogle}
            className="w-full flex justify-center py-3 px-4 border border-[#e6d5c3] rounded-xl shadow-sm bg-white text-sm font-medium text-[#2c241b] hover:bg-[#f4ebe1] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8b5a2b] transition-colors"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5 mr-2" />
            Sign in with Google
          </button>
        </div>
      </div>
    </div>
  );
}
