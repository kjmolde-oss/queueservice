import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { Logger } from "nestjs-pino";
import { BulkDisbursement } from "src/database/entities/bulk.disbursement.entity";
import { DataSource } from "typeorm";
import { SocketGateway } from "./socket.gateway";
import { MessageToClientDto } from "../dto/message-to-client.dto";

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

  async sendMessageToClient(params: MessageToClientDto):Promise<any> {
    this.socketGateway.sendMessageToClient(params.personCode, params.applicationId, params.message);
    this.logger.debug({ ...params }, 'Message sent to client', 'Socket Service');
    return true;
  }

}