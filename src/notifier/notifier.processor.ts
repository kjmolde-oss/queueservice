import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable, Scope } from "@nestjs/common";
import { 
  NOTIFICATION_QUEUE,
  SEND_NOTIFICATION_TO_QUEUE,
  SEND_PRIVATE_NOTIFICATION_TO_QUEUE
} from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { SocketService } from "./service/socket.service";

@Injectable()
@Processor({ name: NOTIFICATION_QUEUE, scope: Scope.REQUEST })
export class NotificationProcessor {
  constructor(
    private readonly socketService: SocketService,
    private readonly logger: Logger
  ) { }

  @OnQueueActive()
  public onActive(job: Job) {
    this.logger.debug(
      job.data,
      `Processing job ${job.id} of type ${job.name}`,
      'Queue Service'
    );
  }

  @OnQueueCompleted()
  public onComplete(job: Job) {
    this.logger.debug(
      job.data,
      `Completed job ${job.id} of type ${job.name}`,
      'Queue Service'
    );
  }

  @OnQueueFailed()
  public onError(job: Job<any>, error: any) {
    this.logger.error(
      { ...job, ...error },
      `Failed job ${job.id} of type ${job.name}: ${error.message}`,
      'Queue Service'
    );
  }

  @Process(SEND_NOTIFICATION_TO_QUEUE)
  public async sendNotificationToQueue(job: Job<any>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of App Notification',
      'Queue Service - Notifier'
    );

    // extracting transaction ID for log tracing
    // let transactionId = params['request']['body']['merchantTransId'];

    try {
      this.logger.debug(
        { ...params },
        'Actual Processing of App Notification',
        'Queue Service - Notifier'
      );
      return this.socketService.sendMessage(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with App Notification Processing: " + error.message,
        "Queue Service - Notifier"
      );
    }
    return true;
  }

  @Process(SEND_PRIVATE_NOTIFICATION_TO_QUEUE)
  public async sendPrivateNotificationToQueue(job: Job<any>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of App Notification',
      'Queue Service - Notifier'
    );

    try {
      this.logger.debug(
        { ...params },
        'Actual Processing of App Notification',
        'Queue Service - Notifier'
      );
      return this.socketService.sendMessageToClient(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with App Notification Processing: " + error.message,
        "Queue Service - Notifier"
      );
    }
    return true;
  }

}