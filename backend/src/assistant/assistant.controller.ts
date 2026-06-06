import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AssistantService } from './assistant.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('assistant')
export class AssistantController {
  constructor(private assistantService: AssistantService) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async handleChat(@Request() req: any, @Body('prompt') prompt: string): Promise<any> {
    return this.assistantService.processChat(req.user.id, prompt);
  }
}
