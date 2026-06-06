import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // 1. Clear existing data
  await prisma.friendShare.deleteMany();
  await prisma.friend.deleteMany();
  await prisma.crowdMetric.deleteMany();
  await prisma.route.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.event.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleared database tables.');

  // 2. Create Users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@eventnav.com',
      name: 'Platform Admin',
      password: hashedPassword,
      role: UserRole.ADMIN,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=admin',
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

  const alice = await prisma.user.create({
    data: {
      email: 'alice@eventnav.com',
      name: 'Alice Smith',
      password: hashedPassword,
      role: UserRole.USER,
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=alice',
      locationLat: 37.77495,
      locationLng: -122.41935,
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
      locationLat: 37.7751,
      locationLng: -122.4191,
      locationUpdatedAt: new Date(),
    },
  });

  console.log('Seeded users.');

  // 3. Create Venue with multi-floor indoor routing graph
  const mapData = {
    nodes: [
      { id: 'entry_1', name: 'Main Entrance', lat: 37.7749, lng: -122.4194, floor: 1, type: 'EXIT', accessible: true },
      { id: 'corridor_1', name: 'Central Lobby Corridor', lat: 37.7750, lng: -122.4192, floor: 1, type: 'CORRIDOR', accessible: true },
      { id: 'hall_a', name: 'Exhibition Hall A', lat: 37.7752, lng: -122.4196, floor: 1, type: 'ROOM', accessible: true },
      { id: 'food_court', name: 'Food Court', lat: 37.7746, lng: -122.4190, floor: 1, type: 'ROOM', accessible: true },
      { id: 'medical_station', name: 'Medical Center', lat: 37.7744, lng: -122.4192, floor: 1, type: 'MEDICAL', accessible: true },
      { id: 'security_point', name: 'Security Checkpoint', lat: 37.7747, lng: -122.4195, floor: 1, type: 'SECURITY', accessible: true },
      { id: 'stairs_1_to_2', name: 'Main Stairs (Floor 1)', lat: 37.7751, lng: -122.4188, floor: 1, type: 'STAIRS', accessible: false },
      { id: 'elevator_1', name: 'Elevator Shaft A', lat: 37.7748, lng: -122.4185, floor: 1, type: 'ELEVATOR', accessible: true },
      
      // Floor 2 Nodes
      { id: 'stairs_2_landing', name: 'Main Stairs (Floor 2)', lat: 37.7751, lng: -122.4188, floor: 2, type: 'STAIRS', accessible: false },
      { id: 'elevator_2_landing', name: 'Elevator Landing (Floor 2)', lat: 37.7748, lng: -122.4185, floor: 2, type: 'ELEVATOR', accessible: true },
      { id: 'second_floor_lobby', name: 'Second Floor Lobby Corridor', lat: 37.7750, lng: -122.4187, floor: 2, type: 'CORRIDOR', accessible: true },
      { id: 'conference_room_1', name: 'Conference Room 101', lat: 37.7754, lng: -122.4190, floor: 2, type: 'ROOM', accessible: true },
      { id: 'vip_lounge', name: 'VIP Sky Lounge', lat: 37.7749, lng: -122.4180, floor: 2, type: 'ROOM', accessible: true }
    ],
    edges: [
      // Floor 1 connections
      { from: 'entry_1', to: 'corridor_1', distance: 25 },
      { from: 'corridor_1', to: 'hall_a', distance: 40 },
      { from: 'corridor_1', to: 'food_court', distance: 50 },
      { from: 'corridor_1', to: 'medical_station', distance: 60 },
      { from: 'corridor_1', to: 'security_point', distance: 30 },
      { from: 'corridor_1', to: 'stairs_1_to_2', distance: 45 },
      { from: 'corridor_1', to: 'elevator_1', distance: 55 },
      
      // Vertical shaft connections
      { from: 'stairs_1_to_2', to: 'stairs_2_landing', distance: 15 },
      { from: 'elevator_1', to: 'elevator_2_landing', distance: 15 },

      // Floor 2 connections
      { from: 'stairs_2_landing', to: 'second_floor_lobby', distance: 10 },
      { from: 'elevator_2_landing', to: 'second_floor_lobby', distance: 10 },
      { from: 'second_floor_lobby', to: 'conference_room_1', distance: 35 },
      { from: 'second_floor_lobby', to: 'vip_lounge', distance: 60 }
    ]
  };

  const venue = await prisma.venue.create({
    data: {
      name: 'San Francisco Convention Center',
      mapData: mapData as any,
    },
  });

  console.log('Seeded venue with routing nodes and edges.');

  // 4. Create Events
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const event1 = await prisma.event.create({
    data: {
      title: 'AI Innovations Summit 2026',
      description: 'Explore the next generation of agentic AI systems, custom chips, and next-generation large models.',
      location: 'hall_a',
      startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0),
      endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 17, 0),
      venueId: venue.id,
    },
  });

  const event2 = await prisma.event.create({
    data: {
      title: 'Glow-Up Festival Networking Dinner',
      description: 'Interact with industry professionals and developers in our food hall and enjoy signature drinks.',
      location: 'food_court',
      startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0),
      endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 21, 0),
      venueId: venue.id,
    },
  });

  const event3 = await prisma.event.create({
    data: {
      title: 'Keynote Panel: Autonomous Agents',
      description: 'Deep dive discussion on building production-ready developer tools and agents with memory systems.',
      location: 'conference_room_1',
      startTime: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 10, 0),
      endTime: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 12, 0),
      venueId: venue.id,
    },
  });

  console.log('Seeded scheduled events.');

  // 5. Create Friendships
  await prisma.friend.create({
    data: { userId: alice.id, friendId: bob.id },
  });
  await prisma.friend.create({
    data: { userId: bob.id, friendId: alice.id },
  });

  console.log('Seeded friendship Alice <-> Bob.');

  // 6. Create Active Friend Share
  // Alice shares location with Bob for 4 hours
  await prisma.friendShare.create({
    data: {
      senderId: alice.id,
      recipientId: bob.id,
      shareType: '4H',
      expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
      active: true,
    },
  });

  console.log('Seeded location share Alice -> Bob.');

  // 7. Seed Crowd Metrics
  const locations = ['hall_a', 'food_court', 'corridor_1', 'vip_lounge', 'conference_room_1'];
  for (const loc of locations) {
    let density = 0.2;
    if (loc === 'hall_a') density = 0.85;
    if (loc === 'food_court') density = 0.65;
    if (loc === 'corridor_1') density = 0.40;

    await prisma.crowdMetric.create({
      data: {
        locationId: loc,
        density,
        timestamp: new Date(),
      },
    });
  }

  console.log('Seeded crowd metrics.');

  // 8. Seed Notification for Alice
  await prisma.notification.create({
    data: {
      userId: alice.id,
      title: 'Welcome to SF Convention Center',
      message: 'Use our Smart Navigation to find routes avoiding the crowded Exhibition Hall A.',
      read: false,
    },
  });

  console.log('Database seeding completed successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
