import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import connectDb from '../db/connect';
import logger from '../logger';
import User from '../module/users/model';
import Note from '../module/notes/model';

const USER_COUNT = 50;
const NOTE_COUNT = 150;
const SALT_ROUNDS = 10;
const SEED_PASSWORD = 'Password123!';

const FIRST_NAMES = [
  'Liam', 'Emma', 'Noah', 'Olivia', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'Lucas',
  'Mia', 'James', 'Amelia', 'Benjamin', 'Harper', 'Elijah', 'Evelyn', 'Henry', 'Abigail', 'Alexander',
  'Ella', 'Sebastian', 'Scarlett', 'Jack', 'Grace', 'Owen', 'Chloe', 'Daniel', 'Victoria', 'Matthew',
  'Riley', 'Samuel', 'Aria', 'Joseph', 'Lily', 'Wyatt', 'Zoey', 'David', 'Nora', 'Carter',
  'Hannah', 'Julian', 'Layla', 'Gabriel', 'Ellie', 'Anthony', 'Aubrey', 'Dylan', 'Addison', 'Isaac',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts',
];

const INTERESTS = [
  'reading', 'hiking', 'cooking', 'gaming', 'coding', 'music', 'travel', 'photography', 'yoga', 'chess',
];

const NOTE_TOPICS = [
  'Grocery list', 'Meeting notes', 'Book ideas', 'Trip itinerary', 'Workout plan', 'Recipe draft',
  'Project todo', 'Budget notes', 'Reading list', 'Interview prep', 'Gift ideas', 'Home renovation',
  'Study notes', 'Garden plan', 'Weekend plan',
];

const NOTE_SENTENCES = [
  'Need to follow up on this by end of week.',
  'Remember to check with the team before finalizing.',
  'Still a draft — revisit and expand later.',
  'Found this useful, keeping it here for reference.',
  'Add more detail once the details are confirmed.',
  'This one is a keeper, refer back often.',
  'Quick note to self, nothing urgent here.',
  'Update once the next steps are clearer.',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMany<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function buildContent(): string {
  const sentenceCount = 2 + Math.floor(Math.random() * 3);
  return pickMany(NOTE_SENTENCES, sentenceCount).join(' ');
}

async function seed(): Promise<void> {
  await connectDb();

  const passwordHash = await bcrypt.hash(SEED_PASSWORD, SALT_ROUNDS);
  const usedEmails = new Set<string>();
  const userDocs = [];

  for (let i = 0; i < USER_COUNT; i += 1) {
    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    let email = `${first.toLowerCase()}.${last.toLowerCase()}@example.com`;
    let suffix = 1;
    while (usedEmails.has(email)) {
      suffix += 1;
      email = `${first.toLowerCase()}.${last.toLowerCase()}${suffix}@example.com`;
    }
    usedEmails.add(email);

    userDocs.push({
      name: `${first} ${last}`,
      email,
      passwordHash,
      role: 'user' as const,
      interests: pickMany(INTERESTS, 1 + Math.floor(Math.random() * 3)),
    });
  }

  const insertedUsers = await User.insertMany(userDocs);
  logger.info(`Seeded ${insertedUsers.length} users`);

  const noteDocs = [];
  for (let i = 0; i < NOTE_COUNT; i += 1) {
    const owner = pick(insertedUsers);
    noteDocs.push({
      title: `${pick(NOTE_TOPICS)} #${i + 1}`,
      content: buildContent(),
      ownerId: owner._id,
    });
  }

  const insertedNotes = await Note.insertMany(noteDocs);
  logger.info(`Seeded ${insertedNotes.length} notes`);

  logger.info(`All seed users share the password: ${SEED_PASSWORD}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  logger.error('Seed failed', err);
  process.exit(1);
});
