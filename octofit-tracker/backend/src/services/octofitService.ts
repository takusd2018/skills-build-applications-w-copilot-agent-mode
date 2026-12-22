import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  const input = _input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
  const userId = typeof input?.userId === 'string' ? input.userId : '';
  const teamId = typeof input?.teamId === 'string' ? input.teamId : '';
  const type = typeof input.type === 'string' ? input.type.trim() : '';
  const minutes = typeof input.minutes === 'number' ? input.minutes : Number.NaN;

  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw Object.assign(new Error('A valid userId and teamId are required'), { status: 400 });
  }
  if (!type || !Number.isFinite(minutes) || minutes < 1) {
    throw Object.assign(new Error('Type and positive minutes are required'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(userId).select('_id').lean(),
    Team.findById(teamId).select('_id').lean(),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('User or team not found'), { status: 404 });
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  const input = _input as { name?: unknown; mascot?: unknown; members?: unknown };
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const mascot = typeof input?.mascot === 'string' ? input.mascot.trim() : '';
  if (!name) {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }

  const memberIds = Array.isArray(input.members)
    ? input.members.filter((member): member is string => typeof member === 'string' && mongoose.isValidObjectId(member))
    : [];

  return Team.create({
    name,
    mascot,
    members: memberIds,
  });
}

export async function getLeaderboard() {
  const teams = await Team.find().select('_id name').lean();
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
  ]);
  const totalsByTeam = new Map(totals.map((entry) => [entry._id.toString(), entry.totalPoints]));

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(_userEmail: string) {
  const user = await User.findOne({ email: _userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const preferredFocuses = [user.fitnessGoal, recentActivity?.type].filter(
    (focus): focus is string => typeof focus === 'string' && focus.length > 0,
  );

  let workout = null;
  for (const focus of preferredFocuses) {
    workout = await Workout.findOne({ focus }).lean();
    if (workout) break;
  }
  if (!workout) {
    workout = await Workout.findOne().lean();
  }
  if (!workout) return [];

  const recentLabel = recentActivity?.type ? `recent ${recentActivity.type} activity` : 'your fitness goal';
  return [{
    ...workout,
    reason: `${recentLabel} matches the ${workout.focus} focus`,
  }];
}

export { User };
