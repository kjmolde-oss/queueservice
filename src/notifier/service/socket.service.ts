import { Injectable } from "@nestjs/common";
import { Logger } from "nestjs-pino";
import { SocketGateway } from "./socket.gateway";

@Injectable()
export class SocketService {
  constructor(
    private readonly socketGateway: SocketGateway,
    private readonly logger: Logger

  ) { }

  async sendMessage(msg: any):Promise<any> {
    this.socketGateway.sendMessage(msg);
    this.logger.debug({ msg }, 'Message Sent to Socket Gateway', 'Socket Service');
    return true;
  }

  async sendMessageToClient(params: any):Promise<any> {
    this.socketGateway.sendNotificationToClient(params);
    this.logger.debug({ ...params }, 'Message sent to client', 'Socket Service');
    return true;
  }

}