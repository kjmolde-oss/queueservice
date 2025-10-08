import { ConfigService } from '@nestjs/config';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { RABBIT_SERVICE } from '../constants';

export const RabbitProvider = {
  provide: RABBIT_SERVICE,
  useFactory: (configService: ConfigService) =>
    ClientProxyFactory.create({
      transport: Transport.TCP,
      options: {
        host: configService.get('rabbit.host'),
        port: configService.get('rabbit.port'),
      },
    }),
  inject: [ConfigService],
};