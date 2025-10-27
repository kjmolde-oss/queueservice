import {
  SubscribeMessage,
  WebSocketGateway,
  OnGatewayInit,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Socket, Server } from 'socket.io';
import { Logger } from "nestjs-pino";
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Notifications } from 'src/database/entities/notifications.entity';
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from '@nestjs/config';
import { aesDecrypt } from 'src/utils/helper.functions';
import { NtpService } from 'src/shared/service/ntp.service';

@Injectable()
@WebSocketGateway(5030, {
  cors: {
    origin: [
      'http://localhost:3030',
      'http://traxionpay.local',
      'http://admin-tools.local',
      'https://merchant-uat.traxionpay.com',
      'https://psslai-uat.traxionpay.com',
      'https://app-uat.traxionpay.com',
      'https://ctm-api-uat.traxionpay.com'
    ],
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['authorization'],
    credentials: true,
  }
})
export class SocketGateway
  implements
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect {

  @WebSocketServer() server: Server;
  private clients: Map<string, Socket> = new Map();

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly ntpService: NtpService,
    private readonly logger: Logger
  ) { }

  async afterInit(server: Server) {
    /*
    this.server = server;
    const origins = this.configService.get<string>('app.corsOrigins')?.split(',')
    .map(origin => origin.trim())
    .filter(origin => origin.length > 0) || [];
    server.engine.opts.cors = {
      origin: '*',
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['authorization'],
      credentials: true,
    };
    */
    console.log('After INIT');
    const currentTime = await this.ntpService.getNetworkTime();
    console.log(currentTime);
  }

  /* send by websocket api */
  @SubscribeMessage('msgToServer')
  handleMessageToServer(client: Socket, payload: string): void {
    this.server.emit('msgToClient', payload);
  }

  /* Subscribe to message event */
  @SubscribeMessage('message')
  handleMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket): any {
    this.logger.debug(`Message received: ${data} from ${client.id}`);
    this.server.emit('message', `Hello ${client.id}`);
  }

  /* Subscribe to broadcast event */
  @SubscribeMessage('broadcast')
  handleBroadcast(@MessageBody() data: any, @ConnectedSocket() client: Socket): any {
    this.logger.debug(`Broadcasting to everyone: ${data} from ${client.id}`);
    this.server.emit('message', data);
  }

  /* Subscribe to notififcation event */
  @SubscribeMessage('notify')
  handleNotification(client: Socket, payload: { clientId: string; applicationId: number, message: string }) {
    const { clientId, applicationId, message } = payload;
    this.sendMessageToClient(clientId, applicationId, message);
  }

  handleDisconnect(client: Socket) {
    const clientId = this.findClient(client);
    if (clientId) {
      this.clients.delete(clientId);
      this.logger.debug(`Client disconnected with ID: ${clientId}`);
    }
  }

  findClient(client: Socket) {
    const clientId = Array.from(this.clients.entries())
      .find(([, socket]) => socket.id === client.id)?.[0];
    return clientId ?? null;
  }

  /**
   * This function sets the client ID of the connecting client if present
   * and uses the server assigned ID if not
   * @param client 
   * @param args 
   */
  async handleConnection(client: Socket, ...args: any[]) {
    const headers = client.handshake.headers;
    const authToken = headers.authorization;
    let clientId = client.handshake.query.clientId as string;
    if (!clientId) {
      clientId = client.id;
      throw new UnauthorizedException('Please provide your client id (person code).');
    }
    try {
      const token = authToken.split(' ')[1];
      if (!token) {
        throw new UnauthorizedException('Token is not provided.');
      }
      const decoded = await this.jwtService.verifyAsync(
        token,
        { secret: this.configService.get<string>('app.accessToken.secret') }
      );
      let user = JSON.parse(aesDecrypt(decoded.user, decoded.random));
      (client as any).user = user;

      let now = new Date().getTime() / 1000;
      if (now > decoded.exp) {
        throw new UnauthorizedException('Token is expired.');
      }
      /* Save client with their ID */
      this.clients.set(clientId.toLowerCase(), client);
      this.logger.debug(`Client connected with ID: ${clientId.toLowerCase()}`);
    } catch (error) {
      this.logger.debug('Unauthorized connection attempt.', error.message);
      client.disconnect();
    }
  }

  /* send by rest api */
  sendMessage(payload: any): any {
    this.server.emit('message', payload);
    return payload;
  }

  sendMessageToClient(clientId: string, applicationId: number, message: any) {
    const clientSocket = this.clients.get(clientId.toLowerCase());
    this.saveNotificationEntry(clientId.toLowerCase(), applicationId, message);
    if (clientSocket) {
      clientSocket.emit('notify', message);
    } else {
      this.logger.debug(`Client with ID ${clientId.toLowerCase()} on socket not found.`);
    }
  }

  async sendNotificationToClient(params: any) {
    const queryRunner = this.dataSource.createQueryRunner('master');
    await queryRunner.connect();
    const notification = await queryRunner.manager.getRepository(Notifications)
      .findOneOrFail({
        where: { id: params.notificationId },
        select: ['id', 'applicationId', 'personCode', 'type', 'title', 'notification', 'attachment', 'data']
      });
    await queryRunner.release();

    notification.data = JSON.parse(notification.data);
    notification['text'] = notification.notification;
    const clientSocket = this.clients.get(notification.personCode.toLowerCase());
    if (clientSocket) {
      clientSocket.emit('notify', notification);
    } else {
      this.logger.debug(`Client with ID ${notification.personCode.toLowerCase()} on socket not found.`);
    }
  }

  async saveNotificationEntry(clientId: string, applicationId: number, message: any) {
    return await this.dataSource.query(
      `INSERT INTO Notifications 
          (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
          OUTPUT INSERTED."ID"
          VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
      [
        applicationId,
        clientId,
        message.type ?? 'message',
        message.title ?? 'Notification',
        message.text,
        message.attachment ?? null,
        message.data ? JSON.stringify(message.data) : null,
        false,
        new Date()
      ]
    );
  }

}