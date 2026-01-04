import React from 'react';
import { Clock } from 'lucide-react';

interface UpdateStatusProps {
  lastUpdate: string;
  nextUpdate: string;
  countdown: string;
}

export const UpdateStatus: React.FC<UpdateStatusProps> = ({
  lastUpdate,
  nextUpdate,
  countdown
}) => {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris'
    });
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg overflow-hidden border border-blue-500/10">
      <div className="p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-blue-400" />
            <span className="text-xs text-gray-400">
              Dernière mise à jour : {formatTime(lastUpdate)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Prochaine mise à jour dans :</span>
            <div className="w-14 text-center">
              <span className="text-xs font-mono text-blue-400">{countdown}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};