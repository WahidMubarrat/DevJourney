import { typeColors } from '@/theme';

export const ENTRY_TYPES = ['problem', 'hackathon', 'skill', 'certification'];

export const entryTypeLabels = {
  problem: 'Problem',
  hackathon: 'Hackathon',
  skill: 'Skill',
  certification: 'Certification',
};

export const entryConfig = {
  problem: {
    label: 'Problem',
    plural: 'Problems',
    icon: '</>',
    color: typeColors.problem,
    titlePlaceholder: 'Two Sum',
    linkPlaceholder: 'https://leetcode.com/problems/two-sum',
    metadataFields: [
      { name: 'platform', label: 'Platform', placeholder: 'LeetCode' },
      { name: 'difficulty', label: 'Difficulty', type: 'select', options: ['easy', 'medium', 'hard'] },
      { name: 'topic', label: 'Topic', placeholder: 'arrays' },
    ],
  },
  hackathon: {
    label: 'Hackathon',
    plural: 'Hackathons',
    icon: 'H',
    color: typeColors.hackathon,
    titlePlaceholder: 'Hack the North',
    linkPlaceholder: 'https://devpost.com/software/your-project',
    metadataFields: [
      { name: 'role', label: 'Role', placeholder: 'Frontend lead' },
      { name: 'result', label: 'Result', placeholder: 'Finalist' },
      { name: 'tech_used', label: 'Tech used', type: 'tags' },
    ],
  },
  skill: {
    label: 'Skill',
    plural: 'Skills',
    icon: '*',
    color: typeColors.skill,
    titlePlaceholder: 'React Native',
    linkPlaceholder: 'https://reactnative.dev',
    metadataFields: [
      { name: 'category', label: 'Category', placeholder: 'Mobile' },
      {
        name: 'level',
        label: 'Level',
        type: 'select',
        options: ['beginner', 'intermediate', 'advanced'],
      },
    ],
  },
  certification: {
    label: 'Certification',
    plural: 'Certs',
    icon: '#',
    color: typeColors.certification,
    titlePlaceholder: 'AWS Cloud Practitioner',
    linkPlaceholder: 'https://credential.example.com',
    metadataFields: [
      { name: 'issuer', label: 'Issuer', placeholder: 'AWS' },
      { name: 'credential_id', label: 'Credential ID', placeholder: 'ABC-123' },
    ],
  },
};

export function emptyEntryValues(type) {
  const today = new Date().toISOString().slice(0, 10);
  const metadata = {};
  for (const field of entryConfig[type].metadataFields) {
    metadata[field.name] = field.type === 'tags' ? [] : field.options?.[0] || '';
  }
  return {
    type,
    title: '',
    notes: '',
    link: '',
    tags: [],
    occurred_on: today,
    metadata,
  };
}

export function valuesFromEntry(entry) {
  return {
    type: entry.type,
    title: entry.title || '',
    notes: entry.notes || '',
    link: entry.link || '',
    tags: entry.tags || [],
    occurred_on: entry.occurred_on || new Date().toISOString().slice(0, 10),
    metadata: {
      ...emptyEntryValues(entry.type).metadata,
      ...(entry.metadata || {}),
    },
  };
}
