import { Injectable } from '@nestjs/common';
import { format } from 'util';
import { MailService } from '@sendgrid/mail';
import { SendEmailTemplateDto } from '../dto/send-email-template.dto';
import { Logger } from 'nestjs-pino';
import { EmailTemplates as ET} from '../templates/email-templates';
import { SendEmailDto } from '../dto/send-email.dto';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Application } from 'src/database/entities/application.entity';

@Injectable()
export class SendgridService {
  private SG_MAIL;
  private NO_REPLY_EMAIL;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly logger: Logger,
  ) {
    this.SG_MAIL = new MailService().setApiKey(process.env.SENDGRID_API_KEY);
    this.NO_REPLY_EMAIL = process.env.NO_REPLY_EMAIL;
  }

  async sendEmailViaTemplate(params: SendEmailTemplateDto) {
    let templateId = null;
    if (params.template === 'BankTransferReceiptEmail') {
      templateId = process.env.SENDGRID_BANK_TRANSFER_TEMPLATE;
    }

    const msg = {
      to: params.emailTo,
      from: this.NO_REPLY_EMAIL,
      templateId,
      dynamicTemplateData: params.context,
    };
    this.logger.debug(JSON.stringify(msg));

    try {
      await this.SG_MAIL.send(msg);
    } catch (error) {
      console.log('Error sending email: ', error);
      console.log('Error data: ', error?.response?.data);

      this.logger.error('Error sending email template');
      this.logger.error(error);
      this.logger.error(error?.response?.data);
    }

    return true;
  }

  async sendEmailTemplate(params: SendEmailTemplateDto) {
    console.log(params);
    this.logger.debug(JSON.stringify(params));

    if (params.template === 'BankTransferReceiptEmail') {
      return await this.sendEmailViaTemplate(params);
    }

    let templateData = null;
    if (params.template === 'KycApprovedEmail') {
      templateData = format(ET.KycApprovedEmail, params.context['name']);
    } else if (params.template === 'MerchantApprovedEmail') {
      templateData = format(ET.MerchantApprovedEmail, params.context['name']);
    } else if (params.template === 'BillsPaymentReceiptEmail') {
      templateData = format(
        ET.BillsPaymentReceiptEmail,
        params.context['name'] ?? 'dear customer',
        params.context['refNo'],
        params.context['biller'],
        params.context['amount'],
        params.context['dateOfTransaction'],
        params.context['timeOfTransaction'],
      );
    } else if (params.template === 'BayadCenterBillsPaymentReceiptEmail') {
      templateData = format(
        ET.BayadCenterBillsPaymentReceiptEmail,
        params.context['name'] ?? 'dear customer',
        params.context['refNo'],
        params.context['partnerRefNo'],
        params.context['biller'],
        params.context['amount'],
        params.context['dateOfTransaction'],
        params.context['timeOfTransaction'],
      );
    } else if (params.template === 'EloadReceiptEmail') {
      templateData = format(
        ET.EloadReceiptEmail,
        params.context['name'] ?? 'dear customer',
        params.context['provider'],
        params.context['productCode'],
        params.context['receiverMobileNumber'],
        params.context['amount'],
        params.context['dateOfTransaction'],
        params.context['timeOfTransaction'],
      );
    } else if (params.template === 'CashinEmail') {
      templateData = format(
        ET.CashinEmail,
        params.context['name'] ?? 'dear customer',
        params.context['txnId'],
        params.context['ccy'],
        params.context['amount'],
      );
    } else if (params.template === 'CoopDepositRequestEmail') {
      templateData = ET.CoopDepositRequestEmail;
    } else if (params.template === 'CoopDepositApprovedEmail') {
      templateData = format(
        ET.CoopDepositApprovedEmail,
        params.context['depositSlipRefNo'],
      );
    } else if (params.template === 'CoopDepositFundTransferEmail') {
      templateData = format(
        ET.CoopDepositFundTransferEmail,
        params.context['transactionRefNo'],
        params.context['amount'],
      );
    } else if (params.template === 'MerchantApprovedCreationEmail') {
      templateData = format(
        ET.MerchantApprovedCreationEmail, 
        params.context['baseUrl'],
        params.context['personCode'],
        );
    }

    const msg = {
      to: params.emailTo,
      from: this.NO_REPLY_EMAIL,
      subject: params.subject,
      html: templateData.replace('\n', '') ?? '',
    };

    try {
      await this.SG_MAIL.send(msg);
    } catch (error) {}

    return true;
  }

  async sendEmail(sendEmailDto: SendEmailDto) {
    const msg = {
      to: sendEmailDto.emailTo,
      from: this.NO_REPLY_EMAIL,
      subject: sendEmailDto.subject,
      html: sendEmailDto.content,
    };

    if(sendEmailDto?.applicationId) {
      let application = await this.dataSource.getRepository(Application).findOneBy({
        id: sendEmailDto.applicationId
      });
       
      if (application){
        if(application.emailApiKey) this.SG_MAIL = new MailService().setApiKey(application.emailApiKey); 
      }
    }
     
    try {
      await this.SG_MAIL.send(msg);
    } catch (error) {
      this.logger.error(
        { messageData: msg, dtoData: sendEmailDto, error: error },
        'Error sending email.',
        'Service Queue - Mailer (SendGrid)'
      );
    }
    return true;
  }


  async sendEmailAttachment(sendEmailDto: SendEmailDto) {
    const msg = {
      to: sendEmailDto.emailTo,
      from: this.NO_REPLY_EMAIL,
      subject: sendEmailDto.subject,
      html: sendEmailDto.content,
      attachments: sendEmailDto.attachments
    };

    if(sendEmailDto?.applicationId) {
      let application = await this.dataSource.getRepository(Application).findOneBy({
        id: sendEmailDto.applicationId
      });
       
      if (application){
        if(application.emailApiKey) this.SG_MAIL = new MailService().setApiKey(application.emailApiKey); 
      }
    }

    try {
      await this.SG_MAIL.send(msg);
    } catch (error) {
      this.logger.error(
        { ...msg, ...error },
        'Error sending email with attachemnt.',
        'Service Queue - Mailer (SendGrid) with attachment'
      );
    }
    return true;
  }

  async sendCustomReportEmail(params) {
    const msg = {
      to: params.emailTo,
      from: this.NO_REPLY_EMAIL,
      subject: 'Traxionpay - Daily Custom Report',
      html: 'Good day! Attached is your daily custom report from Traxionpay.',
      attachments: [
        {
          content: params.attachment,
          filename: params.filename,
          type: 'text/csv',
          disposition: 'attachment',
        },
      ],
    };

    try {
      await this.SG_MAIL.send(msg);
    } catch (error) {}

    return true;
  }

  async sendOTPEmail(sendEmailDto: SendEmailDto) {
    const msg = {
      to: sendEmailDto.emailTo,
      from: this.NO_REPLY_EMAIL,
      subject: sendEmailDto.subject, 
      html: sendEmailDto.content,
    };
    
    if(sendEmailDto?.applicationId) {
      let application = await this.dataSource.getRepository(Application).findOneBy({
        id: sendEmailDto.applicationId
      });
       
      if (application){
        if(application.emailApiKey) this.SG_MAIL = new MailService().setApiKey(application.emailApiKey); 
      }
    }
    
    try {
      await this.SG_MAIL.send(msg);
    } catch (error) {
      this.logger.error(
        { messageData: msg, dtoData: sendEmailDto, error: error },
        'Error sending email.',
        'Service Queue - Mailer (SendGrid)'
      );
    }
    return true;
  }
}
