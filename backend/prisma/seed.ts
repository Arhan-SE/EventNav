import { PrismaClient, UserRole, AchievementCategory } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const ACHIEVEMENTS = [
  { key: 'first_steps', title: 'First Steps', description: 'Complete your first navigation', icon: '🗺️', category: AchievementCategory.NAVIGATION, threshold: 1 },
  { key: 'navigator', title: 'Navigator', description: 'Complete 10 indoor navigations', icon: '🧭', category: AchievementCategory.NAVIGATION, threshold: 10 },
  { key: 'pathfinder', title: 'Pathfinder', description: 'Navigate 50 routes', icon: '🔍', category: AchievementCategory.NAVIGATION, threshold: 50 },
  { key: 'social_butterfly', title: 'Social Butterfly', description: 'Add your first friend', icon: '🦋', category: AchievementCategory.SOCIAL, threshold: 1 },
  { key: 'squad_goals', title: 'Squad Goals', description: 'Have 5 friends at the event', icon: '👥', category: AchievementCategory.SOCIAL, threshold: 5 },
  { key: 'explorer', title: 'Explorer', description: 'Visit all venue halls', icon: '🏛️', category: AchievementCategory.EXPLORER, threshold: 7 },
  { key: 'event_hopper', title: 'Event Hopper', description: 'Attend 3 events', icon: '🎪', category: AchievementCategory.EXPLORER, threshold: 3 },
  { key: 'safety_first', title: 'Safety First', description: 'Check emergency exits on arrival', icon: '🚨', category: AchievementCategory.SAFETY, threshold: 1 },
  { key: 'step_starter', title: 'Step Starter', description: 'Walk 1,000 steps at an event', icon: '👟', category: AchievementCategory.FITNESS, threshold: 1000 },
  { key: 'marathon_mover', title: 'Marathon Mover', description: 'Walk 10,000 steps at an event', icon: '🏃', category: AchievementCategory.FITNESS, threshold: 10000 },
  { key: 'distance_champ', title: 'Distance Champ', description: 'Walk 5km at events', icon: '🥇', category: AchievementCategory.FITNESS, threshold: 5000 },
];

async function main() {
  console.log('Starting database seeding...');

  // Clear all tables in dependency order
  await prisma.userAchievement.deleteMany();
  await prisma.footstepSession.deleteMany();
  await prisma.locationHistory.deleteMany();
  await prisma.eventAttendee.deleteMany();
  await prisma.friendRequest.deleteMany();
  await prisma.friendShare.deleteMany();
  await prisma.friend.deleteMany();
  await prisma.crowdMetric.deleteMany();
  await prisma.route.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.event.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.adminToken.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.user.deleteMany();
  console.log('Cleared tables.');

  // Seed achievements
  for (const a of ACHIEVEMENTS) {
    await prisma.achievement.upsert({ where: { key: a.key }, update: {}, create: a });
  }
  console.log('Seeded achievements.');

  // Seed admin token
  const adminBootstrapToken = `adm_${crypto.randomBytes(32).toString('hex')}`;
  await prisma.adminToken.create({
    data: {
      label: 'Bootstrap Admin Token',
      token: adminBootstrapToken,
      createdBy: 'seed',
    },
  });
  console.log(`\n🔑 Admin Token: ${adminBootstrapToken}\nSave this — it is the only way to access /api/v1/admin/* endpoints.\n`);

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@eventnav.com',
      name: 'Platform Admin',
      password: hashedPassword,
      role: UserRole.ADMIN,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=admin',
      stepCount: 0,
    },
  });

  const alice = await prisma.user.create({
    data: {
      email: 'alice@eventnav.com',
      name: 'Alice Smith',
      password: hashedPassword,
      role: UserRole.USER,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=alice',
      stepCount: 3200,
      distanceWalkedM: 2400,
      locationLat: 51.5082,
      locationLng: -0.0243,
      locationUpdatedAt: new Date(),
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: 'bob@eventnav.com',
      name: 'Bob Johnson',
      password: hashedPassword,
      role: UserRole.USER,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=bob',
      stepCount: 8750,
      distanceWalkedM: 6560,
      locationLat: 51.5079,
      locationLng: -0.0248,
      locationUpdatedAt: new Date(),
    },
  });

  const organizer = await prisma.user.create({
    data: {
      email: 'organizer@eventnav.com',
      name: 'Event Organizer',
      password: hashedPassword,
      role: UserRole.ORGANIZER,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=organizer',
    },
  });

  console.log('Seeded users.');

  // Venue with routing graph (real coords around venue center -0.0245, 51.5080)
  const mapData = {
    nodes: [
      { id: 'registration', name: 'Registration', lat: 51.5074, lng: -0.0252, floor: 1, type: 'EXIT', accessible: true },
      { id: 'corridor_main', name: 'Main Corridor', lat: 51.5077, lng: -0.0248, floor: 1, type: 'CORRIDOR', accessible: true },
      { id: 'main_stage', name: 'Main Stage', lat: 51.5083, lng: -0.0240, floor: 1, type: 'ROOM', accessible: true },
      { id: 'conference_hall', name: 'Conference Hall', lat: 51.5080, lng: -0.0255, floor: 1, type: 'ROOM', accessible: true },
      { id: 'food_court', name: 'Food Court', lat: 51.5076, lng: -0.0242, floor: 1, type: 'ROOM', accessible: true },
      { id: 'gallery', name: 'Gallery', lat: 51.5085, lng: -0.0250, floor: 1, type: 'ROOM', accessible: true },
      { id: 'rest_area', name: 'Rest Area', lat: 51.5083, lng: -0.0256, floor: 1, type: 'ROOM', accessible: true },
      { id: 'workshop', name: 'Workshop Zone', lat: 51.5079, lng: -0.0235, floor: 1, type: 'ROOM', accessible: true },
      { id: 'exit_north', name: 'North Exit', lat: 51.5088, lng: -0.0245, floor: 1, type: 'EXIT', accessible: true },
      { id: 'medical', name: 'Medical Station', lat: 51.5075, lng: -0.0246, floor: 1, type: 'MEDICAL', accessible: true },
      { id: 'security', name: 'Security Point', lat: 51.5073, lng: -0.0250, floor: 1, type: 'SECURITY', accessible: true },
      { id: 'elevator', name: 'Elevator', lat: 51.5080, lng: -0.0245, floor: 1, type: 'ELEVATOR', accessible: true },
      { id: 'stairs', name: 'Main Stairs', lat: 51.5081, lng: -0.0244, floor: 1, type: 'STAIRS', accessible: false },
    ],
    edges: [
      { from: 'registration', to: 'corridor_main', distance: 40 },
      { from: 'corridor_main', to: 'main_stage', distance: 80 },
      { from: 'corridor_main', to: 'conference_hall', distance: 60 },
      { from: 'corridor_main', to: 'food_court', distance: 45 },
      { from: 'corridor_main', to: 'gallery', distance: 90 },
      { from: 'corridor_main', to: 'rest_area', distance: 100 },
      { from: 'corridor_main', to: 'workshop', distance: 70 },
      { from: 'corridor_main', to: 'elevator', distance: 30 },
      { from: 'corridor_main', to: 'stairs', distance: 25 },
      { from: 'elevator', to: 'exit_north', distance: 50 },
      { from: 'stairs', to: 'exit_north', distance: 55 },
      { from: 'registration', to: 'medical', distance: 20 },
      { from: 'registration', to: 'security', distance: 15 },
      { from: 'gallery', to: 'rest_area', distance: 40 },
    ],
  };

  const venue = await prisma.venue.create({
    data: {
      name: 'EventNav Arena',
      mapData: mapData as any,
      lat: 51.5080,
      lng: -0.0245,
    },
  });
  console.log('Seeded venue.');

  // Events
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const [event1, event2, event3, event4] = await Promise.all([
    prisma.event.create({
      data: {
        title: 'AI Innovations Summit 2026',
        description: 'Explore agentic AI, custom chips, and next-gen large models.',
        location: 'main_stage',
        imageUrl: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 0),
        venueId: venue.id,
        maxAttendees: 2000,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Glow-Up Festival Networking Dinner',
        description: 'Network with industry professionals over signature drinks.',
        location: 'food_court',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21, 0),
        venueId: venue.id,
        maxAttendees: 500,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Keynote: Autonomous Agents',
        description: 'Deep dive into building production-ready developer tools with memory systems.',
        location: 'conference_hall',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        startTime: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 10, 0),
        endTime: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 12, 0),
        venueId: venue.id,
        maxAttendees: 800,
      },
    }),
    prisma.event.create({
      data: {
        title: 'Design Systems Workshop',
        description: 'Hands-on session building scalable design systems with modern tooling.',
        location: 'workshop',
        imageUrl: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800',
        startTime: new Date(nextWeek.getFullYear(), nextWeek.getMonth(), nextWeek.getDate(), 13, 0),
        endTime: new Date(nextWeek.getFullYear(), nextWeek.getMonth(), nextWeek.getDate(), 16, 0),
        venueId: venue.id,
        maxAttendees: 200,
      },
    }),
  ]);
  console.log('Seeded events.');

  // Friendships
  await prisma.$transaction([
    prisma.friend.create({ data: { userId: alice.id, friendId: bob.id } }),
    prisma.friend.create({ data: { userId: bob.id, friendId: alice.id } }),
  ]);

  // Location share: Alice → Bob (1H)
  await prisma.friendShare.create({
    data: {
      senderId: alice.id,
      recipientId: bob.id,
      shareType: '1H',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });
  console.log('Seeded friends & shares.');

  // Event attendance
  await Promise.all([
    prisma.eventAttendee.create({ data: { userId: alice.id, eventId: event1.id } }),
    prisma.eventAttendee.create({ data: { userId: bob.id, eventId: event1.id } }),
    prisma.eventAttendee.create({ data: { userId: alice.id, eventId: event2.id } }),
  ]);
  console.log('Seeded event attendance.');

  // Crowd metrics (demo density per zone)
  const zones = [
    { locationId: 'main_stage', density: 0.88 },
    { locationId: 'food_court', density: 0.65 },
    { locationId: 'conference_hall', density: 0.42 },
    { locationId: 'gallery', density: 0.30 },
    { locationId: 'corridor_main', density: 0.50 },
    { locationId: 'rest_area', density: 0.20 },
    { locationId: 'workshop', density: 0.55 },
  ];
  await Promise.all(zones.map(z => prisma.crowdMetric.create({ data: z })));
  console.log('Seeded crowd metrics.');

  // Alice earns "social_butterfly" achievement (has a friend)
  const socialAchievement = await prisma.achievement.findUnique({ where: { key: 'social_butterfly' } });
  if (socialAchievement) {
    await prisma.userAchievement.create({
      data: { userId: alice.id, achievementId: socialAchievement.id, progress: 1 },
    });
  }

  // Bob earns "step_starter" achievement
  const stepAchievement = await prisma.achievement.findUnique({ where: { key: 'step_starter' } });
  if (stepAchievement) {
    await prisma.userAchievement.create({
      data: { userId: bob.id, achievementId: stepAchievement.id, progress: 8750 },
    });
  }
  console.log('Seeded achievements for users.');

  // Notifications
  await Promise.all([
    prisma.notification.create({
      data: {
        userId: alice.id,
        title: 'Welcome to EventNav Arena',
        message: 'Use Smart Navigation to avoid crowds in the Main Stage area.',
        type: 'info',
      },
    }),
    prisma.notification.create({
      data: {
        userId: bob.id,
        title: '🏃 Achievement Unlocked: Step Starter!',
        message: 'You walked 1,000 steps at the event.',
        type: 'achievement',
      },
    }),
  ]);

  console.log('\n✅ Seeding complete!');
  console.log('Seeded accounts:');
  console.log('  admin@eventnav.com     / password123  (ADMIN)');
  console.log('  organizer@eventnav.com / password123  (ORGANIZER)');
  console.log('  alice@eventnav.com     / password123  (USER)');
  console.log('  bob@eventnav.com       / password123  (USER)');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
