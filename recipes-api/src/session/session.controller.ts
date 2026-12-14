import { Controller, Post, Body, HttpStatus, HttpCode } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { LoginRequestDto, LoginResponseDto } from './session.dto';
import { Public } from '../auth/decorators/public.decorator';

@Controller('sessions') 
export class SessionController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post() 
  @HttpCode(HttpStatus.OK) 
  async signIn(@Body() loginDto: LoginRequestDto): Promise<LoginResponseDto> {
    const token = await this.authService.login(loginDto); 
    return { token }; 
  }
}