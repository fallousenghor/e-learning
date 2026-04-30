import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../utils/enums';

/**
 * OwnershipGuard — vérifie que l'utilisateur accède/modifie SES propres ressources.
 * Les ADMIN bypassent cette vérification.
 *
 * Utilisation :
 *   @UseGuards(OwnershipGuard)
 *   Le guard compare request.params.id avec request.user.id
 */
@Injectable()
export class OwnershipGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    // Les ADMIN ont accès à tout
    if (user.role === UserRole.ADMIN) {
      return true;
    }

    const resourceId = request.params.id || request.params.userId;

    if (!resourceId) {
      return true; // Pas de ressource scopée
    }

    if (resourceId !== user.id) {
      throw new ForbiddenException(
        "Vous ne pouvez accéder qu'à vos propres ressources",
      );
    }

    return true;
  }
}
