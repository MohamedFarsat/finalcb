import React, { useState } from 'react';
import { ThumbsUp, Github, ExternalLink } from 'lucide-react';
import { Submission, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type Props = {
  submission: Submission;
  onVoteChange: () => void;
};

export function SubmissionCard({ submission, onVoteChange }: Props) {
  const { user } = useAuth();
  const [isVoting, setIsVoting] = useState(false);

  const handleVote = async () => {
    if (!user || isVoting) return;

    setIsVoting(true);
    try {
      if (submission.user_voted) {
        await supabase
          .from('votes')
          .delete()
          .eq('submission_id', submission.id)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('votes')
          .insert({
            submission_id: submission.id,
            user_id: user.id,
          });
      }
      onVoteChange();
    } catch (error) {
      console.error('Error voting:', error);
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="bg-white border-4 border-black shadow-[8px_8px_0_black]">
      {submission.screenshot_url && (
        <div className="aspect-video bg-[#F7F7F7] border-b-4 border-black overflow-hidden">
          <img
            src={submission.screenshot_url}
            alt={submission.project_name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-2xl font-black mb-2">{submission.project_name}</h3>
            <p className="text-sm font-bold mb-1">TEAM: {submission.team_name}</p>
            <p className="text-sm font-bold text-black/60">BY: {submission.participant_name}</p>
          </div>
          
          <button
            onClick={handleVote}
            disabled={!user || isVoting}
            className={`flex items-center gap-2 px-6 py-3 border-3 border-black shadow-[4px_4px_0_black] hover:shadow-[6px_6px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-black disabled:opacity-50 disabled:cursor-not-allowed ${
              submission.user_voted ? 'bg-[#6C3BFF] text-white' : 'bg-[#FFD60A]'
            }`}
          >
            <ThumbsUp className="w-5 h-5" />
            {submission.vote_count || 0}
          </button>
        </div>
        
        <p className="text-sm font-medium mb-4 leading-relaxed">{submission.description}</p>
        
        <div className="flex gap-3">
          {submission.github_url && (
            <a
              href={submission.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-black text-white border-3 border-black shadow-[4px_4px_0_black] hover:shadow-[6px_6px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-bold text-sm"
            >
              <Github className="w-4 h-4" />
              CODE
            </a>
          )}
          {submission.demo_url && (
            <a
              href={submission.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-[#00F0FF] border-3 border-black shadow-[4px_4px_0_black] hover:shadow-[6px_6px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all font-bold text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              DEMO
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
