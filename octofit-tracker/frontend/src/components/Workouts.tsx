import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: Workout[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load workout suggestions');
      });
  }, []);

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loading={suggestions === null && !error}
      empty={suggestions !== null && suggestions.length === 0}
      emptyText="No workout suggestions"
      error={error}
    >
      {suggestions?.map((workout) => (
        <p key={workout.title}>{workout.title} - {workout.reason}</p>
      ))}
    </CapabilityCard>
  );
}
