import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export class CreateEventDto {
  title!: string;
  description!: string;
  location!: string;
  startTime!: Date;
  endTime!: Date;
  venueId!: string;
}

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.event.findMany({
      include: {
        venue: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        venue: true,
      },
    });
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }
    return event;
  }

  async create(dto: CreateEventDto) {
    // Verify venue exists
    const venue = await this.prisma.venue.findUnique({
      where: { id: dto.venueId },
    });
    if (!venue) {
      throw new NotFoundException(`Venue with ID ${dto.venueId} not found`);
    }

    return this.prisma.event.create({
      data: {
        title: dto.title,
        description: dto.description,
        location: dto.location,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        venueId: dto.venueId,
      },
    });
  }

  async update(id: string, dto: Partial<CreateEventDto>) {
    const event = await this.prisma.event.findUnique({
      where: { id },
    });
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return this.prisma.event.update({
      where: { id },
      data: {
        ...dto,
        startTime: dto.startTime ? new Date(dto.startTime) : undefined,
        endTime: dto.endTime ? new Date(dto.endTime) : undefined,
      },
    });
  }

  async delete(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    await this.prisma.event.delete({ where: { id } });
    return { success: true };
  }

  // ─── Attendance ─────────────────────────────────────────────────────────────

  async joinEvent(userId: string, eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { attendees: true } } },
    });
    if (!event) throw new NotFoundException('Event not found');
    if (event._count.attendees >= event.maxAttendees) {
      throw new ConflictException('Event is at full capacity');
    }

    const existing = await this.prisma.eventAttendee.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });
    if (existing) throw new ConflictException('Already attending this event');

    await this.prisma.$transaction([
      this.prisma.eventAttendee.create({ data: { userId, eventId } }),
      this.prisma.user.update({
        where: { id: userId },
        data: { eventsAttended: { increment: 1 } },
      }),
    ]);

    return { success: true, eventId };
  }

  async leaveEvent(userId: string, eventId: string) {
    const attendee = await this.prisma.eventAttendee.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });
    if (!attendee) throw new NotFoundException('Not attending this event');

    await this.prisma.eventAttendee.delete({
      where: { userId_eventId: { userId, eventId } },
    });
    return { success: true };
  }

  async getEventAttendees(eventId: string) {
    return this.prisma.eventAttendee.findMany({
      where: { eventId },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });
  }

  async getUserEvents(userId: string) {
    return this.prisma.eventAttendee.findMany({
      where: { userId },
      include: {
        event: {
          include: { venue: { select: { name: true } } },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });
  }

  async getUpcoming() {
    return this.prisma.event.findMany({
      where: { startTime: { gt: new Date() } },
      include: {
        venue: { select: { name: true } },
        _count: { select: { attendees: true } },
      },
      orderBy: { startTime: 'asc' },
      take: 20,
    });
  }
}
