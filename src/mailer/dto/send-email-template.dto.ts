export class SendEmailTemplateDto {
    emailTo: string;
    subject: string;
    template: string;
    context: object;
}