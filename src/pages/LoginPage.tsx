import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, UserPlus } from 'lucide-react';

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        await signUp(formData.email, formData.password, formData.displayName);
        navigate('/');
      } else {
        await signIn(formData.email, formData.password);
        navigate('/');
      }
    } catch (error: any) {
      alert(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <Navbar />
      
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white border-4 border-black shadow-[12px_12px_0_black] p-8">
          <div className="flex items-center gap-4 mb-8">
            {isSignUp ? <UserPlus className="w-10 h-10" /> : <LogIn className="w-10 h-10" />}
            <h1 className="text-4xl font-black">{isSignUp ? 'SIGN UP' : 'LOGIN'}</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isSignUp && (
              <div>
                <label className="block font-black mb-2">DISPLAY NAME *</label>
                <input
                  type="text"
                  required
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                />
              </div>
            )}

            <div>
              <label className="block font-black mb-2">EMAIL *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
              />
            </div>

            <div>
              <label className="block font-black mb-2">PASSWORD *</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-8 py-4 bg-[#6C3BFF] text-white border-3 border-black shadow-[6px_6px_0_black] hover:shadow-[8px_8px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-black text-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'LOADING...' : isSignUp ? 'CREATE ACCOUNT' : 'LOGIN'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="font-bold hover:underline"
            >
              {isSignUp ? 'Already have an account? LOGIN' : "Don't have an account? SIGN UP"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
