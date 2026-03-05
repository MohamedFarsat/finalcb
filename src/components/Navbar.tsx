import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Code2, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b-4 border-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-[#6C3BFF] p-3 border-3 border-black shadow-[4px_4px_0_black] group-hover:shadow-[6px_6px_0_black] group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] transition-all">
              <Code2 className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tight">CHATANDBUILD</span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                {profile?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-6 py-3 bg-[#FFD60A] border-3 border-black shadow-[4px_4px_0_black] hover:shadow-[6px_6px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-bold"
                  >
                    <Shield className="w-5 h-5" />
                    ADMIN
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-6 py-3 bg-[#FF4D4D] text-white border-3 border-black shadow-[4px_4px_0_black] hover:shadow-[6px_6px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-bold"
                >
                  <LogOut className="w-5 h-5" />
                  LOGOUT
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-6 py-3 bg-[#6C3BFF] text-white border-3 border-black shadow-[4px_4px_0_black] hover:shadow-[6px_6px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-bold"
              >
                LOGIN
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
