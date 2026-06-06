import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAI } from 'openai';

interface ActionResponse {
  response: string;
  action: 'NAVIGATE' | 'FIND_FRIEND' | 'DISCOVER_EVENTS' | 'ANALYZE_CROWDS' | 'NONE';
  payload?: any;
}

@Injectable()
export class AssistantService {
  private readonly logger = new Logger(AssistantService.name);
  private openai?: OpenAI;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey && apiKey !== 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx') {
      this.openai = new OpenAI({ apiKey });
    } else {
      this.logger.warn('OpenAI API Key is missing or default. Falling back to local rule-based parsing engine.');
    }
  }

  async processChat(userId: string, prompt: string): Promise<ActionResponse> {
    // 1. Gather context from DB
    const venue = await this.prisma.venue.findFirst();
    const nodes = venue ? (venue.mapData as any).nodes || [] : [];
    const events = await this.prisma.event.findMany({ take: 10 });
    const friends = await this.prisma.friend.findMany({
      where: { userId },
      include: { friend: { select: { id: true, name: true, email: true } } },
    }).then(list => list.map(f => f.friend));

    // If OpenAI is available, call it
    if (this.openai) {
      try {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: `You are the EventNav Assistant, an Action Engine. Your job is to parse user intents and return a structured JSON response containing:
1. "response" (text: markdown description of what you are doing)
2. "action" (string: one of "NAVIGATE", "FIND_FRIEND", "DISCOVER_EVENTS", "ANALYZE_CROWDS", "NONE")
3. "payload" (object: action-specific variables)

Here is the current Venue context:
Nodes: ${JSON.stringify(nodes.map((n: any) => ({ id: n.id, name: n.name, type: n.type, floor: n.floor })))}
Events: ${JSON.stringify(events.map((e: any) => ({ id: e.id, title: e.title, location: e.location })))}
Friends: ${JSON.stringify(friends.map((f: any) => ({ id: f.id, name: f.name })))}

Action Mappings:
- User wants to navigate/walk to a place: action="NAVIGATE", payload={"targetNodeId": "<matching node id>", "targetName": "<node name>"}
- User wants to locate/track a friend: action="FIND_FRIEND", payload={"friendId": "<friend id>", "friendName": "<friend name>"}
- User wants to find what's happening or show events: action="DISCOVER_EVENTS", payload={"searchTerm": "<query>"}
- User asks if a place is crowded or wants crowd analysis: action="ANALYZE_CROWDS", payload={"locationId": "<matching node id>"}
- General FAQs or questions: action="NONE", payload={}

Provide your output strictly in JSON format matching the schema.`,
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
        });

        const content = response.choices[0].message.content;
        if (content) {
          return JSON.parse(content) as ActionResponse;
        }
      } catch (err) {
        this.logger.error('OpenAI API call failed, using rule fallback.', err);
      }
    }

    // Fallback: Local rule-based NLP parser
    return this.parseLocalRules(prompt, nodes, events, friends);
  }

  private parseLocalRules(prompt: string, nodes: any[], events: any[], friends: any[]): ActionResponse {
    const text = prompt.toLowerCase();

    // 1. Navigation Rule
    if (text.includes('take me') || text.includes('navigate to') || text.includes('go to') || text.includes('route to') || text.includes('way to')) {
      const match = nodes.find(n => text.includes(n.name.toLowerCase()) || text.includes(n.id.toLowerCase()));
      if (match) {
        return {
          response: `Starting navigation route to **${match.name}** (Floor ${match.floor}) for you.`,
          action: 'NAVIGATE',
          payload: { targetNodeId: match.id, targetName: match.name },
        };
      }
      // Try fuzzy matching keywords (e.g. stage, food, entrance)
      const keywordMatch = nodes.find(n => {
        const parts = n.name.toLowerCase().split(' ');
        return parts.some((p: string) => p.length > 2 && text.includes(p));
      });
      if (keywordMatch) {
        return {
          response: `I think you want to go to **${keywordMatch.name}**. Initializing route now.`,
          action: 'NAVIGATE',
          payload: { targetNodeId: keywordMatch.id, targetName: keywordMatch.name },
        };
      }
    }

    // 2. Friend finding Rule
    if (text.includes('friend') || text.includes('where is') || text.includes('locate') || text.includes('find')) {
      const match = friends.find(f => text.includes(f.name.toLowerCase()));
      if (match) {
        return {
          response: `Locating your friend **${match.name}** on the Friend Radar.`,
          action: 'FIND_FRIEND',
          payload: { friendId: match.id, friendName: match.name },
        };
      }
    }

    // 3. Crowd Analysis Rule
    if (text.includes('crowd') || text.includes('busy') || text.includes('full') || text.includes('packed') || text.includes('congested')) {
      const match = nodes.find(n => text.includes(n.name.toLowerCase()) || text.includes(n.id.toLowerCase()));
      if (match) {
        return {
          response: `Checking crowd density and occupancy stats around **${match.name}**.`,
          action: 'ANALYZE_CROWDS',
          payload: { locationId: match.id },
        };
      }
      return {
        response: `Showing current overall venue crowd heatmap.`,
        action: 'ANALYZE_CROWDS',
        payload: {},
      };
    }

    // 4. Discover Events Rule
    if (text.includes('event') || text.includes('concert') || text.includes('schedule') || text.includes('show') || text.includes('happen')) {
      return {
        response: `Here are the latest scheduled events. You can search or filter them dynamically.`,
        action: 'DISCOVER_EVENTS',
        payload: { searchTerm: prompt },
      };
    }

    // 5. Default FAQ Conversation
    return {
      response: `I'm here to help navigate. Try command requests like:\n* *"Take me to the Main Stage"* \n* *"Where is my friend?"* \n* *"Is the Food Court crowded?"*`,
      action: 'NONE',
    };
  }
}
