import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true
  });

  if (process.env.NODE_ENV === 'development') {
    app.enableCors({
      origin: 'http://localhost:4200',
      credentials: true,
    });
  } else {
    const allowedOrigins = [
      'link-de-prod-depois',
      'link-de-homol-depois',
      'https://portal.grupojacto.com.br',
      'https://portal-hml.grupojacto.com.br',
      'https://api-portal.grupojacto.com.br',
      'https://api-hml-portal.grupojacto.com.br',
    ];

    app.enableCors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Não permitido por CORS: ${origin}`), false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'Accept',
        'X-Requested-With',
      ],
      credentials: true,
      maxAge: 86400,
    });
  }

  if (process.env.NODE_ENV !== 'development') {
    app.use(helmet());

    app.use(
      helmet.contentSecurityPolicy({
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      }),
    );

    app.use(helmet.hidePoweredBy());
  }

  const config = new DocumentBuilder()
    .setTitle('Plataforma de recrutamento e seleção - Jacto')
    .setDescription('')
    .setVersion('v1')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'Bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'Bearer',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  app.use('/swagger/v1/swagger.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(document);
  });

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      docExpansion: 'list',
      deepLinking: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
