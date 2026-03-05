import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { HackathonCard } from '../components/HackathonCard';
import { Hackathon, supabase } from '../lib/supabase';
import { Rocket } from 'lucide-react';

export function HomePage() {
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHackathons();
  }, []);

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
        <div className="mb-12 bg-[#6C3BFF] border-4 border-black shadow-[12px_12px_0_black] p-12 text-white">
          <div className="flex items-center gap-4 mb-6">
            <Rocket className="w-16 h-16" />
            <h1 className="text-6xl font-black">HACKATHONS</h1>
          </div>
          <p className="text-2xl font-bold">
            BUILD. SUBMIT. WIN. Join the most exciting hackathons and showcase your projects!
          </p>
        </div>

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
      </div>
    </div>
  );
}
