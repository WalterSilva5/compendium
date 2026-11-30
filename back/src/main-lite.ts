import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { AppLiteModule } from './app-lite.module';

// Sinaliza ao /health e à UI que este processo é o app de aprendizado (sem os
// módulos de investimento). O shell desktop usa esse modo para exibir somente
// Aprendizado + Backup.
process.env.COMPENDIUM_MODE = 'lite';
// O lite não carrega AuthModule: o acesso é sempre local, sem usuário/senha.
process.env.AUTH_ENABLED = 'false';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppLiteModule);

  // Cabeçalhos de segurança. CSP fica desligada para não quebrar o Swagger local.
  app.use(helmet({ contentSecurityPolicy: false }));

  // Payload maior para importação de CSV.
  app.use(json({ limit: '5mb' }));
  app.use(urlencoded({ extended: true, limit: '5mb' }));

  const http = app.getHttpAdapter().getInstance();
  http.disable('x-powered-by');
  http.set('trust proxy', 1);

  const corsOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: corsOrigins.length ? corsOrigins : true,
    credentials: true,
  });

  const prefix = process.env.API_PREFIX || 'api';
  app.setGlobalPrefix(prefix);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Compendium')
    .setDescription('Plataforma de aprendizado — API (catálogo, progresso, notas, tutor, Obsidian e backup)')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup(`${prefix}/docs`, app, SwaggerModule.createDocument(app, config));

  // Porta padrão do sidecar do desktop (a que o Tauri espera); o resto do
  // bootstrap segue o main.ts.
  const port = Number(process.env.PORT || 9778);

  // No desktop Tauri o próprio NestJS serve o build do Angular na mesma
  // origem (API + UI na mesma porta). Em dev o `ng serve` usa proxy para
  // /api; se o build não existir, o site segue só API.
  const uiDir = process.env.UI_DIR
    ? resolve(process.env.UI_DIR)
    : join(__dirname, '..', '..', 'front', 'dist', 'front', 'browser');
  if (existsSync(join(uiDir, 'index.html'))) {
    app.useStaticAssets(uiDir, { index: 'index.html' });
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
      res.sendFile(join(uiDir, 'index.html'));
    });
    console.log(`UI em http://localhost:${port}/ (${uiDir})`);
  }

  await app.listen(port, '0.0.0.0');
  // eslint-disable-next-line no-console
  console.log(`API em http://localhost:${port}/${prefix} (docs: /${prefix}/docs)`);
}

bootstrap();
