import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { HackathonCard } from '../components/HackathonCard';
import { Hackathon, supabase } from '../lib/supabase';
import { Rocket, Trophy, Users, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchHackathons();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchHackathons = async () => {
    try {
      const { data, error } = await supabase
        .from('hackathons')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHackathons(data || []);
    } catch (error) {
      console.error('Error fetching hackathons:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section - Always Visible */}
        <div className="mb-12 bg-[#6C3BFF] border-4 border-black shadow-[12px_12px_0_black] p-12 text-white">
          <div className="flex items-center gap-4 mb-6">
            <Rocket className="w-16 h-16" />
            <h1 className="text-6xl font-black">HACKATHONS</h1>
          </div>
          <p className="text-2xl font-bold">
            BUILD. SUBMIT. WIN. Join the most exciting hackathons and showcase your projects!
          </p>
        </div>

        {/* Welcome Message for Non-Authenticated Users */}
        {!user && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white border-4 border-black shadow-[12px_12px_0_black] p-12 mb-8">
              <h2 className="text-4xl font-black mb-6 text-center">WELCOME TO CHATANDBUILD HACKATHONS!</h2>
              <p className="text-xl font-bold mb-8 text-center">
                Join our community of builders and innovators. Participate in exciting hackathons, showcase your projects, and compete for amazing prizes!
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-[#FFD60A] border-4 border-black shadow-[6px_6px_0_black] p-6">
                  <Trophy className="w-12 h-12 mb-4" />
                  <h3 className="text-xl font-black mb-2">COMPETE</h3>
                  <p className="font-bold">Join hackathons and compete with talented developers worldwide</p>
                </div>
                
                <div className="bg-[#00F0FF] border-4 border-black shadow-[6px_6px_0_black] p-6">
                  <Zap className="w-12 h-12 mb-4" />
                  <h3 className="text-xl font-black mb-2">BUILD</h3>
                  <p className="font-bold">Create amazing projects and bring your ideas to life</p>
                </div>
                
                <div className="bg-[#FF005C] border-4 border-black shadow-[6px_6px_0_black] p-6 text-white">
                  <Users className="w-12 h-12 mb-4" />
                  <h3 className="text-xl font-black mb-2">CONNECT</h3>
                  <p className="font-bold">Network with fellow builders and grow your skills</p>
                </div>
              </div>
              
              <div className="text-center">
                <Link
                  to="/login"
                  className="inline-block px-12 py-4 bg-[#6C3BFF] text-white border-4 border-black shadow-[8px_8px_0_black] hover:shadow-[12px_12px_0_black] hover:translate-x-[-4px] hover:translate-y-[-4px] transition-all font-black text-2xl"
                >
                  GET STARTED NOW
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Hackathon Listings for Authenticated Users */}
        {user && (
          <>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block px-8 py-4 bg-white border-4 border-black shadow-[8px_8px_0_black] font-black text-xl">
                  LOADING...
                </div>
              </div>
            ) : hackathons.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-block px-8 py-4 bg-white border-4 border-black shadow-[8px_8px_0_black] font-black text-xl">
                  NO HACKATHONS YET
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {hackathons.map((hackathon) => (
                  <HackathonCard key={hackathon.id} hackathon={hackathon} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
