// KINSOU Osias : GL-1 US01 - Authentification
import { Body, CanActivate, Controller, ExecutionContext, ForbiddenException, Injectable, Post, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Db } from './db';

export type User = { id: number; nom: string; role: 'EMPLOYE' | 'SUPERIEUR' };

const guard = (role: User['role']) => {
  @Injectable()
  class RoleGuard implements CanActivate {
    constructor(readonly jwt: JwtService) {}
    canActivate(ctx: ExecutionContext) {
      const req = ctx.switchToHttp().getRequest();
      try {
        req.user = this.jwt.verify(req.headers.authorization?.replace('Bearer ', ''));
      } catch {
        throw new UnauthorizedException('Session expirée, reconnectez-vous.');
      }
      if (req.user.role !== role) throw new ForbiddenException('Accès refusé.');
      return true;
    }
  }
  return RoleGuard;
};
export const EmployeGuard = guard('EMPLOYE');
export const SuperieurGuard = guard('SUPERIEUR');

@Controller('auth')
export class AuthController {
  constructor(private db: Db, private jwt: JwtService) {}

  @Post('login')
  async login(@Body() body: { email?: string; motDePasse?: string }) {
    const [user] = await this.db.query<User>(
      `SELECT id, nom, role FROM utilisateur
       WHERE email = $1 AND mot_de_passe = crypt($2, mot_de_passe)`,
      [body?.email ?? '', body?.motDePasse ?? ''],
    );
    if (!user) throw new UnauthorizedException('E-mail ou mot de passe incorrect.');
    return { token: this.jwt.sign({ ...user }), user };
  }
}
