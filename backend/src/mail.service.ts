// VONANON Martin : GL-5 US05 - Notification employé
// VONANON Martin : GL-6 US06 - Notification supérieur
import { Injectable, Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';

@Injectable()
export class MailService {
  private transport = createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });

  // Un mail en échec ne doit pas annuler la demande déjà enregistrée.
  async envoyer(to: string, subject: string, text: string) {
    try {
      await this.transport.sendMail({ from: 'conges@gasa.test', to, subject, text });
    } catch (e) {
      new Logger('Mail').error(`Envoi impossible à ${to} : ${e}`);
    }
  }
}
