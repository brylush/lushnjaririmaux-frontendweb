import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from '../auth/auth.service';
import { CurrentUser } from '../auth/decorators/currentUser.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CheckUserAccessGuard } from '../auth/guards/userAccess.guard';
import { ParseUserIdPipe } from '../auth/pipes/parseUserId.pipe';
import { LoginResponseDto } from '../session/session.dto';
import { Role, type Session } from '../types/auth';
import { UserService } from './user.service';
import {
  PublicUserResponseDto,
  RegisterUserRequestDto,
  UpdateUserRequestDto,
  UserListResponseDto,
} from './user.dto';

// 'me' of een getal: Swagger moet weten dat het id ook een string mag zijn
const USER_ID_PARAM = {
  name: 'id',
  description: "ID of the user or 'me' for the signed in user",
  example: 'me',
};

@ApiTags('Users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - you need to be signed in',
})
@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  @ApiCreatedResponse({
    description: 'Register a new user and get a token',
    type: LoginResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiConflictResponse({ description: 'Email already exists' })
  @Public()
  @Post()
  async registerUser(
    @Body() registerDto: RegisterUserRequestDto,
  ): Promise<LoginResponseDto> {
    const token = await this.authService.register(registerDto);
    return { token };
  }

  @ApiOkResponse({ description: 'Get all users', type: UserListResponseDto })
  @ApiForbiddenResponse({ description: 'Only admins can list all users' })
  @Get()
  @Roles(Role.ADMIN)
  async getAllUsers(): Promise<UserListResponseDto> {
    return this.userService.getAll();
  }

  // 'me' = de aangemelde gebruiker, zo hoeft de front-end zijn id niet te kennen
  @ApiOkResponse({ description: 'Get user by ID', type: PublicUserResponseDto })
  @ApiParam(USER_ID_PARAM)
  @ApiNotFoundResponse({ description: 'User not found or no access' })
  @Get(':id')
  @UseGuards(CheckUserAccessGuard)
  async getUserById(
    @Param('id', ParseUserIdPipe) id: 'me' | number,
    @CurrentUser() user: Session,
  ): Promise<PublicUserResponseDto> {
    return this.userService.getById(id === 'me' ? user.id : id);
  }

  @ApiOkResponse({ description: 'Update user', type: PublicUserResponseDto })
  @ApiParam(USER_ID_PARAM)
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'User not found or no access' })
  @ApiConflictResponse({ description: 'Email already exists' })
  @Put(':id')
  @UseGuards(CheckUserAccessGuard)
  async updateUserById(
    @Param('id', ParseUserIdPipe) id: 'me' | number,
    @CurrentUser() user: Session,
    @Body() updateUserDto: UpdateUserRequestDto,
  ): Promise<PublicUserResponseDto> {
    return this.userService.updateById(
      id === 'me' ? user.id : id,
      updateUserDto,
    );
  }

  @ApiNoContentResponse({ description: 'Delete user' })
  @ApiParam(USER_ID_PARAM)
  @ApiNotFoundResponse({ description: 'User not found or no access' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(CheckUserAccessGuard)
  async deleteUserById(
    @Param('id', ParseUserIdPipe) id: 'me' | number,
    @CurrentUser() user: Session,
  ): Promise<void> {
    await this.userService.deleteById(id === 'me' ? user.id : id);
  }
}
