import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @ApiOkResponse({ description: 'The API is running', type: String })
  @Public()
  @Get('ping')
  ping(): string {
    return 'pong';
  }
}
