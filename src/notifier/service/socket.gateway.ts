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
import { Injectable } from '@nestjs/common';
import { Socket, Server } from 'socket.io';
import { Logger } from "nestjs-pino";
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Notifications } from 'src/database/entities/notifications.entity';

@Injectable()
@WebSocketGateway(5030, { 
  cors: {
    origin: /https?:\/\/(.*\.)?traxionpay\.com$/,
    methods: ['GET', 'POST'],
    credentials: true, // Include cookies, if necessary
  }, 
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
    private readonly logger: Logger
  ) {}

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

  afterInit(server: Server) {
    this.logger.debug('Init');
  }

  handleDisconnect(client: Socket) {
    const clientId = this.findClient(client);
    if (clientId) {
      this.clients.delete(clientId);
      this.logger.debug(`Client disconnected with ID: ${clientId}`);
    }
  }

  findClient(client: Socket) {
    const clientId =  Array.from(this.clients.entries())
    .find(([, socket]) => socket.id === client.id)?.[0];
    return clientId ?? null;
  }

  /**
   * This function sets the client ID of the connecting client if present
   * and uses the server assigned ID if not
   * @param client 
   * @param args 
   */
  handleConnection(client: Socket, ...args: any[]) {
    let clientId = client.handshake.query.clientId as string;
    if (!clientId) {
      clientId = client.id;
    }
    /* Save client with their ID */
    this.clients.set(clientId, client);
    this.logger.debug(`Client connected with ID: ${clientId}`);
    console.log(this.clients);
  }

  /* send by rest api */
  sendMessage(payload: any): any {
    this.server.emit('message', payload);
    return payload; 
  }

  sendMessageToClient(clientId: string, applicationId: number, message: any) {
    const clientSocket = this.clients.get(clientId);
    if (clientSocket) {
      this.saveNotificationEntry(clientId, applicationId, message);
      clientSocket.emit('notify', message); 
    } else {
      this.logger.debug(`Client with ID ${clientId} not found.`);
    }
  }

  async saveNotificationEntry(clientId: string, applicationId: number, message: any) {
    return await this.dataSource.getRepository(Notifications)
      .insert({
        applicationId: applicationId,
        personCode: clientId,
        type: message.type ?? 'message',
        notification: message.text,
        attachment: message.attachment ?? null,
        isRead: false,
        dateTimeCreated: new Date()
      });
  }

  @SubscribeMessage('notify')
  handleNotification(client: Socket, payload: { clientId: string; applicationId: number, message: string }) {
    const { clientId, applicationId, message } = payload;
    this.sendMessageToClient(clientId, applicationId, message);
  }

}