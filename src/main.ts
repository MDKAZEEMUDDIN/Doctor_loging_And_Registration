/**
 * Entry: main.ts — bootstrap NestJS app, Swagger, guards, static files.
 */
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

async function bootstrap() {
  if (process.env.NEST_DEBUG === '1') {
    const inspector = require('node:inspector') as typeof import('node:inspector');
    console.log('\nWaiting for debugger on port 9229...');
    console.log('In Cursor: press F5 and choose "Attach to NestJS (port 9229)"\n');
    inspector.waitForDebugger();
    console.log('Debugger attached. Starting server...\n');
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: false,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setGlobalPrefix('api');

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Doctor & Patient Clinic API')
    .setDescription(
      'Register/Login (JWT), profiles, and appointment CRUD for doctors and patients',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Register and login')
    .addTag('Doctor', 'Doctor profile (JWT + doctor role)')
    .addTag('Patient', 'Patient profile (JWT + patient role)')
    .addTag('Appointments', 'Appointment CRUD (JWT required)')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = 3000;
  await app.listen(port);
  console.log(`Server: http://localhost:${port}`);
  console.log(`Swagger: http://localhost:${port}/api/docs`);
  console.log(`Login UI: http://localhost:${port}/index.html`);
}
bootstrap();
