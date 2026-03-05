import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { SubmissionCard } from '../components/SubmissionCard';
import { Hackathon, Submission, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Trophy, Upload, Calendar, Clock } from 'lucide-react';

export function HackathonPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [hackathon, setHackathon] = useState<Hackathon | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [featuredSubmissions, setFeaturedSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    project_name: '',
    description: '',
    github_url: '',
    demo_url: '',
    team_name: '',
    participant_name: '',
    screenshot: null as File | null,
  });

  useEffect(() => {
    if (id) {
      fetchHackathon();
      fetchSubmissions();
    }
  }, [id]);

  const fetchHackathon = async () => {
    try {
      const { data, error } = await supabase
        .from('hackathons')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setHackathon(data);
    } catch (error) {
      console.error('Error fetching hackathon:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('submissions')
        .select('*')
        .eq('hackathon_id', id)
        .order('created_at', { ascending: false });

      if (submissionsError) throw submissionsError;

      const { data: votesData, error: votesError } = await supabase
        .from('votes')
        .select('submission_id, user_id');

      if (votesError) throw votesError;

      const voteCounts = votesData.reduce((acc, vote) => {
        acc[vote.submission_id] = (acc[vote.submission_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const enrichedSubmissions = submissionsData.map((submission) => ({
        ...submission,
        vote_count: voteCounts[submission.id] || 0,
        user_voted: user ? votesData.some(v => v.submission_id === submission.id && v.user_id === user.id) : false,
      }));

      const sorted = [...enrichedSubmissions].sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0));
      const topVoteCount = sorted[0]?.vote_count || 0;
      const thirdPlaceCount = sorted[2]?.vote_count || 0;
      
      const featured = sorted.filter(s => s.vote_count >= thirdPlaceCount && s.vote_count > 0).slice(0, 5);

      setSubmissions(enrichedSubmissions);
      setFeaturedSubmissions(featured);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !hackathon) return;

    setUploading(true);
    try {
      let screenshotUrl = null;

      if (formData.screenshot) {
        const fileExt = formData.screenshot.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('submission-screenshots')
          .upload(fileName, formData.screenshot);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('submission-screenshots')
          .getPublicUrl(fileName);

        screenshotUrl = publicUrl;
      }

      const { error } = await supabase.from('submissions').insert({
        hackathon_id: hackathon.id,
        user_id: user.id,
        project_name: formData.project_name,
        description: formData.description,
        github_url: formData.github_url || null,
        demo_url: formData.demo_url || null,
        team_name: formData.team_name,
        participant_name: formData.participant_name,
        screenshot_url: screenshotUrl,
      });

      if (error) throw error;

      setFormData({
        project_name: '',
        description: '',
        github_url: '',
        demo_url: '',
        team_name: '',
        participant_name: '',
        screenshot: null,
      });

      fetchSubmissions();
    } catch (error) {
      console.error('Error submitting project:', error);
      alert('Error submitting project. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F7]">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-5rem)]">
          <div className="px-8 py-4 bg-white border-4 border-black shadow-[8px_8px_0_black] font-black text-xl">
            LOADING...
          </div>
        </div>
      </div>
    );
  }

  if (!hackathon) {
    return <Navigate to="/" />;
  }

  const now = new Date();
  const openDate = new Date(hackathon.open_date);
  const closeDate = new Date(hackathon.close_date);
  const isOpen = now >= openDate && now <= closeDate;
  const isClosed = now > closeDate;
  const status = isOpen ? 'OPEN' : isClosed ? 'CLOSED' : 'UPCOMING';
  const statusColor = isOpen ? 'bg-[#00F0FF]' : isClosed ? 'bg-[#FF4D4D]' : 'bg-[#FFD60A]';

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 bg-white border-4 border-black shadow-[12px_12px_0_black] p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              {hackathon.image_url && (
                <img
                  src={hackathon.image_url}
                  alt={hackathon.name}
                  className="h-12 w-12 object-contain border-3 border-black"
                />
              )}
              <h1 className="text-5xl font-black">{hackathon.name}</h1>
            </div>
            <span className={`${statusColor} px-6 py-3 border-3 border-black font-black text-lg whitespace-nowrap`}>
              {status}
            </span>
          </div>
          
          <div className="flex gap-8">
            <div className="flex items-center gap-2 font-bold">
              <Calendar className="w-5 h-5" />
              <span>OPENS: {new Date(hackathon.open_date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 font-bold">
              <Clock className="w-5 h-5" />
              <span>CLOSES: {new Date(hackathon.close_date).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {featuredSubmissions.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Trophy className="w-10 h-10" />
              <h2 className="text-4xl font-black">TOP PROJECTS</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredSubmissions.map((submission) => (
                <SubmissionCard
                  key={submission.id}
                  submission={submission}
                  onVoteChange={fetchSubmissions}
                />
              ))}
            </div>
          </div>
        )}

        {isOpen && user && (
          <div className="mb-12 bg-white border-4 border-black shadow-[12px_12px_0_black] p-8">
            <div className="flex items-center gap-4 mb-6">
              <Upload className="w-10 h-10" />
              <h2 className="text-4xl font-black">SUBMIT PROJECT</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-black mb-2">PROJECT NAME *</label>
                  <input
                    type="text"
                    required
                    value={formData.project_name}
                    onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
                    className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                  />
                </div>
                
                <div>
                  <label className="block font-black mb-2">TEAM NAME *</label>
                  <input
                    type="text"
                    required
                    value={formData.team_name}
                    onChange={(e) => setFormData({ ...formData, team_name: e.target.value })}
                    className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black mb-2">DESCRIPTION *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-black mb-2">GITHUB URL</label>
                  <input
                    type="url"
                    value={formData.github_url}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                    className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                  />
                </div>
                
                <div>
                  <label className="block font-black mb-2">DEMO URL</label>
                  <input
                    type="url"
                    value={formData.demo_url}
                    onChange={(e) => setFormData({ ...formData, demo_url: e.target.value })}
                    className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black mb-2">PARTICIPANT NAME *</label>
                <input
                  type="text"
                  required
                  value={formData.participant_name}
                  onChange={(e) => setFormData({ ...formData, participant_name: e.target.value })}
                  className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] focus:shadow-[6px_6px_0_black] focus:translate-x-[-2px] focus:translate-y-[-2px] transition-all font-bold outline-none"
                />
              </div>

              <div>
                <label className="block font-black mb-2">SCREENSHOT</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({ ...formData, screenshot: e.target.files?.[0] || null })}
                  className="w-full px-4 py-3 border-3 border-black shadow-[4px_4px_0_black] font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full px-8 py-4 bg-[#6C3BFF] text-white border-3 border-black shadow-[6px_6px_0_black] hover:shadow-[8px_8px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-black text-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'SUBMITTING...' : 'SUBMIT PROJECT'}
              </button>
            </form>
          </div>
        )}

        {!user && isOpen && (
          <div className="mb-12 bg-[#FFD60A] border-4 border-black shadow-[12px_12px_0_black] p-8 text-center">
            <p className="text-2xl font-black">LOGIN TO SUBMIT YOUR PROJECT!</p>
          </div>
        )}

        <div>
          <h2 className="text-4xl font-black mb-6">ALL SUBMISSIONS</h2>
          {submissions.length === 0 ? (
            <div className="text-center py-12 bg-white border-4 border-black shadow-[8px_8px_0_black]">
              <p className="text-xl font-black">NO SUBMISSIONS YET</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {submissions.map((submission) => (
                <SubmissionCard
                  key={submission.id}
                  submission={submission}
                  onVoteChange={fetchSubmissions}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
