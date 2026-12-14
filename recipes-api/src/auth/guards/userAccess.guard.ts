import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Role } from '../../types/auth';

// een gebruiker mag enkel zijn eigen gegevens zien of aanpassen, een admin alles
@Injectable()
export class CheckUserAccessGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();

    if (!request.user) {
      throw new UnauthorizedException('You need to be signed in');
    }

    const { id: userId, roles } = request.user;
    const id = request.params.id;

    // 404 i.p.v. 403: niet verklappen dat die gebruiker bestaat
    if (id !== 'me' && id !== String(userId) && !roles.includes(Role.ADMIN)) {
      throw new NotFoundException('No user with this id exists');
    }

    return true;
  }
}
