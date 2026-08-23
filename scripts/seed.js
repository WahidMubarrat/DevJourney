import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

function loadEnv() {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
}

loadEnv();

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SEED_SERVICE_KEY;

if (!url || !serviceKey) {
  throw new Error('Missing EXPO_PUBLIC_SUPABASE_URL or SEED_SERVICE_KEY in .env');
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const platforms = ['LeetCode', 'Codeforces', 'AtCoder', 'HackerRank'];
const topics = ['arrays', 'graphs', 'dp', 'strings', 'binary-search', 'greedy'];
const tech = ['react-native', 'supabase', 'postgres', 'expo', 'node', 'python', 'tailwind'];
const hackathons = ['Hack the North', 'NASA Space Apps', 'BUET CSE Fest', 'Devpost Jam'];
const skills = ['React Native', 'Postgres', 'System Design', 'Docker', 'GraphQL'];
const certs = ['AWS Cloud Practitioner', 'Meta React Native', 'freeCodeCamp APIs'];

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function pick(list, index) {
  return list[index % list.length];
}

function makeEntry(userId, index) {
  const type = ['problem', 'hackathon', 'skill', 'certification'][index % 4];
  const occurred_on = daysAgo(index * 3);
  if (type === 'problem') {
    const topic = pick(topics, index);
    return {
      user_id: userId,
      type,
      title: `${pick(platforms, index)} ${topic} practice ${index + 1}`,
      tags: [topic, pick(tech, index)],
      occurred_on,
      link: 'https://leetcode.com/problemset/',
      notes: 'Seeded competitive programming practice.',
      metadata: {
        platform: pick(platforms, index),
        difficulty: pick(['easy', 'medium', 'hard'], index),
        topic,
      },
    };
  }
  if (type === 'hackathon') {
    return {
      user_id: userId,
      type,
      title: pick(hackathons, index),
      tags: [pick(tech, index), pick(tech, index + 1)],
      occurred_on,
      link: 'https://devpost.com/',
      notes: 'Seeded hackathon log.',
      metadata: {
        role: pick(['Frontend lead', 'Backend lead', 'Full-stack builder'], index),
        result: pick(['Winner', 'Finalist', 'Submitted'], index),
        tech_used: [pick(tech, index), pick(tech, index + 2)],
      },
    };
  }
  if (type === 'skill') {
    return {
      user_id: userId,
      type,
      title: pick(skills, index),
      tags: [pick(tech, index)],
      occurred_on,
      notes: 'Seeded skill progress.',
      metadata: {
        category: pick(['Mobile', 'Backend', 'DevOps', 'Data'], index),
        level: pick(['beginner', 'intermediate', 'advanced'], index),
      },
    };
  }
  return {
    user_id: userId,
    type,
    title: pick(certs, index),
    tags: [pick(tech, index)],
    occurred_on,
    link: 'https://www.freecodecamp.org/certification/',
    notes: 'Seeded certification.',
    metadata: {
      issuer: pick(['AWS', 'Meta', 'freeCodeCamp'], index),
      credential_id: `DJ-${String(index + 1).padStart(4, '0')}`,
    },
  };
}

async function main() {
  const email = 'demo@devjourney.app';
  const password = 'devjourney-demo-123';

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: 'Demo Student' },
  });

  if (createError && !/already/i.test(createError.message)) throw createError;

  let userId = created?.user?.id;
  if (!userId) {
    const { data, error } = await supabase.auth.admin.listUsers();
    if (error) throw error;
    userId = data.users.find((user) => user.email === email)?.id;
  }
  if (!userId) throw new Error('Could not resolve demo user id');

  await supabase.from('entries').delete().eq('user_id', userId);
  const rows = Array.from({ length: 64 }, (_, index) => makeEntry(userId, index));
  const { error } = await supabase.from('entries').insert(rows);
  if (error) throw error;
  console.log(`Seeded ${rows.length} entries for ${email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
