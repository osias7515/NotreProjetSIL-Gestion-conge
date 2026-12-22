// HOUNVENOU Cabel : GL-3 US03 - Demande de congé
import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { EmployeGuard, SuperieurGuard } from './auth';
import { CongesService } from './conges.service';

@Controller('conges')
export class CongesController {
  constructor(private conges: CongesService) {}

  @Get('solde') @UseGuards(EmployeGuard)
  solde(@Req() r: any) { return this.conges.solde(r.user.id); }

  @Get('mes-demandes') @UseGuards(EmployeGuard)
  mes(@Req() r: any) { return this.conges.mesDemandes(r.user.id); }

  @Post() @UseGuards(EmployeGuard)
  soumettre(@Req() r: any, @Body() b: { dateDebut?: string; dateFin?: string }) {
    return this.conges.soumettre(r.user.id, b?.dateDebut, b?.dateFin);
  }

  @Get('equipe') @UseGuards(SuperieurGuard)
  equipe(@Req() r: any) { return this.conges.demandesEquipe(r.user.id); }

  @Patch(':id/accepter') @UseGuards(SuperieurGuard)
  accepter(@Req() r: any, @Param('id', ParseIntPipe) id: number) {
    return this.conges.decider(r.user.id, id, 'ACCEPTEE');
  }

  @Patch(':id/rejeter') @UseGuards(SuperieurGuard)
  rejeter(@Req() r: any, @Param('id', ParseIntPipe) id: number) {
    return this.conges.decider(r.user.id, id, 'REJETEE');
  }
}
