import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock } from 'lucide-react';
import { Hackathon } from '../lib/supabase';

type Props = {
  hackathon: Hackathon;
};

export function HackathonCard({ hackathon }: Props) {
  const now = new Date();
  const openDate = new Date(hackathon.open_date);
  const closeDate = new Date(hackathon.close_date);
  
  const isOpen = now >= openDate && now <= closeDate;
  const isClosed = now > closeDate;
  
  const status = isOpen ? 'OPEN' : isClosed ? 'CLOSED' : 'UPCOMING';
  const statusColor = isOpen ? 'bg-[#00F0FF]' : isClosed ? 'bg-[#FF4D4D]' : 'bg-[#FFD60A]';

  return (
    <Link
      to={`/hackathons/${hackathon.id}`}
      className="block bg-white border-4 border-black shadow-[8px_8px_0_black] hover:shadow-[12px_12px_0_black] hover:translate-x-[-4px] hover:translate-y-[-4px] transition-all p-6"
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          {hackathon.image_url && (
            <img
              src={hackathon.image_url}
              alt={hackathon.name}
              className="h-12 w-12 object-contain border-3 border-black flex-shrink-0"
            />
          )}
          <h3 className="text-2xl font-black leading-tight">{hackathon.name}</h3>
        </div>
        <span className={`${statusColor} px-4 py-2 border-3 border-black font-black text-sm whitespace-nowrap flex-shrink-0`}>
          {status}
        </span>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Calendar className="w-4 h-4" />
          <span>OPENS: {new Date(hackathon.open_date).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-bold">
          <Clock className="w-4 h-4" />
          <span>CLOSES: {new Date(hackathon.close_date).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}
