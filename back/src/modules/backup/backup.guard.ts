import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalModeService } from '../../common/local-mode.service';

/**
 * Backup é uma operação global (arquivo inteiro do SQLite). Em modo local o
 * usuário implícito é o dono; com autenticação ligada, só ADMIN_EMAILS acessa.
 */
@Injectable()
export class BackupGuard implements CanActivate {
  constructor(
    private readonly localMode: LocalModeService,
    private readonly config: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    if (this.localMode.isEnabled()) return true;
    const request = context.switchToHttp().getRequest();
    const email = String(request.user?.email || '').toLowerCase();
    const allowed = (this.config.get<string>('ADMIN_EMAILS') || '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    if (!email || !allowed.includes(email)) {
      throw new ForbiddenException('Acesso restrito ao administrador.');
    }
    return true;
  }
}
