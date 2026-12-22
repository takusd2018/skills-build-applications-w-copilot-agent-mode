import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  members: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load teams');
      });
  }, []);

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      loading={teams === null && !error}
      empty={teams !== null && teams.length === 0}
      emptyText="No teams"
      error={error}
    >
      {teams?.map((team) => (
        <p key={team.name}>{team.name} - {team.members.length} members</p>
      ))}
    </CapabilityCard>
  );
}
