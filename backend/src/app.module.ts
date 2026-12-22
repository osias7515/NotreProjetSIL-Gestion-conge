// KINSOU Osias : GL-1 US01 - Authentification
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth';
import { CongesController } from './conges.controller';
import { CongesService } from './conges.service';
import { Db } from './db';
import { MailService } from './mail.service';

@Module({
  imports: [JwtModule.registerAsync({ useFactory: () => ({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '8h' } }) })],
  controllers: [AuthController, CongesController],
  providers: [Db, MailService, CongesService],
})
export class AppModule {}
