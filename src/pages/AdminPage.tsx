import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';
import { Hackathon, Submission, supabase } from '../lib/supabase';
import { Shield, Plus, ExternalLink } from 'lucide-react';

export function AdminPage() {
  const { profile } = useAuth();
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [selectedHackathon, setSelectedHackathon] = useState<string>('');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    open_date: '',
    close_date: '',
    image: null as File | null,
  });

  useEffect(() => {
    fetchHackathons();
  }, []);

  useEffect(() => {
    if (selectedHackathon) {
      fetchSubmissions(selectedHackathon);
    }
  }, [selectedHackathon]);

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
    }
  };

  const fetchSubmissions = async (hackathonId: string) => {
    try {
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('submissions')
        .select('*')
        .eq('hackathon_id', hackathonId)
        .order('created_at', { ascending: false });

      if (submissionsError) throw submissionsError;

      const { data: votesData, error: votesError } = await supabase
        .from('votes')
        .select('submission_id');

      if (votesError) throw votesError;

      const voteCounts = votesData.reduce((acc, vote) => {
        acc[vote.submission_id] = (acc[vote.submission_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const enrichedSubmissions = submissionsData.map((submission) => ({
        ...submission,
        vote_count: voteCounts[submission.id] || 0,
      }));

      setSubmissions(enrichedSubmissions);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setUploading(true);
    try {
      let imageUrl = null;

      if (formData.image) {
        const fileExt = formData.image.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('hackathon-images')
          .upload(fileName, formData.image);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('hackathon-images')
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      const { error } = await supabase.from('hackathons').insert({
        name: formData.name,
        open_date: formData.open_date,
        close_date: formData.close_date,
        image_url: imageUrl,
        created_by: profile.id,
      });

      if (error) throw error;

      setFormData({
        name: '',
        open_date: '',
        close_date: '',
        image: null,
      });

      fetchHackathons();
    } catch (error) {
      console.error('Error creating hackathon:', error);
      alert('Error creating hackathon. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (!profile || profile.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 bg-[#FFD60A] border-4 border-black shadow-[12px_12px_0_black] p-8">
          <div className="flex items-center gap-4">
            <Shield className="w-12 h-12" />
            <h1 className="text-5xl font-black">ADMIN DASHBOARD</h1>
          </div>
        </div>

        <div className="mb-12 bg-white border-4 border-black shadow-[12px_12px_0_black] p-8">
          <div className="flex items-center gap-4 mb-6">
            <Plus className="w-10 h-10" />
            <h2 className="text-4xl font-black">CREATE HACKATHON</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block font-black mb-2">HACKATHON NAME *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-black mb-2">OPEN DATE *</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.open_date}
                  onChange={(e) => setFormData({ ...formData, open_date: e.target.value })}
                  className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                />
              </div>
              
              <div>
                <label className="block font-black mb-2">CLOSE DATE *</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.close_date}
                  onChange={(e) => setFormData({ ...formData, close_date: e.target.value })}
                  className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-black mb-2">HACKATHON IMAGE</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full px-8 py-4 bg-[#6C3BFF] text-white border-3 border-black shadow-[6px_6px_0_black] hover:shadow-[8px_8px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-black text-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'CREATING...' : 'CREATE HACKATHON'}
            </button>
          </form>
        </div>

        <div className="bg-white border-4 border-black shadow-[12px_12px_0_black] p-8">
          <h2 className="text-4xl font-black mb-6">VIEW SUBMISSIONS</h2>
          
          <div className="mb-6">
            <label className="block font-black mb-2">SELECT HACKATHON</label>
            <select
              value={selectedHackathon}
              onChange={(e) => setSelectedHackathon(e.target.value)}
              className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] font-bold outline-none"
            >
              <option value="">-- SELECT --</option>
              {hackathons.map((hackathon) => (
                <option key={hackathon.id} value={hackathon.id}>
                  {hackathon.name}
                </option>
              ))}
            </select>
          </div>

          {selectedHackathon && (
            <div className="overflow-x-auto">
              <table className="w-full border-3 border-black">
                <thead>
                  <tr className="bg-[#FFD60A] border-b-3 border-black">
                    <th className="px-4 py-3 text-left font-black border-r-3 border-black">PROJECT</th>
                    <th className="px-4 py-3 text-left font-black border-r-3 border-black">TEAM</th>
                    <th className="px-4 py-3 text-left font-black border-r-3 border-black">PARTICIPANT</th>
                    <th className="px-4 py-3 text-left font-black border-r-3 border-black">VOTES</th>
                    <th className="px-4 py-3 text-left font-black">LINKS</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center font-black">
                        NO SUBMISSIONS YET
                      </td>
                    </tr>
                  ) : (
                    submissions.map((submission) => (
                      <tr key={submission.id} className="border-b-3 border-black">
                        <td className="px-4 py-3 font-bold border-r-3 border-black">{submission.project_name}</td>
                        <td className="px-4 py-3 font-bold border-r-3 border-black">{submission.team_name}</td>
                        <td className="px-4 py-3 font-bold border-r-3 border-black">{submission.participant_name}</td>
                        <td className="px-4 py-3 font-bold border-r-3 border-black">{submission.vote_count}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            {submission.github_url && (
                              <a
                                href={submission.github_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 bg-black text-white border-2 border-black font-bold text-sm hover:bg-[#6C3BFF] transition-colors"
                              >
                                CODE
                              </a>
                            )}
                            {submission.demo_url && (
                              <a
                                href={submission.demo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 bg-[#00F0FF] border-2 border-black font-bold text-sm hover:bg-[#FFD60A] transition-colors"
                              >
                                DEMO
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
