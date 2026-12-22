import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load leaderboard');
      });
  }, []);

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      loading={leaderboard === null && !error}
      empty={leaderboard !== null && leaderboard.length === 0}
      emptyText="No leaderboard scores"
      error={error}
    >
      {leaderboard?.map((entry) => (
        <p key={entry.teamName}>
          {entry.rank}. {entry.teamName} - {entry.totalPoints} points
        </p>
      ))}
    </CapabilityCard>
  );
}
