import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonApplication } from "./person.application.entity";
import { Token } from "./token.entity";
import { TransactionFee } from "./transaction.fee.entity";
import { TransactionHeader } from "./transaction.header.entity";
import { UploadedFile } from "./uploaded.file.entity";
import { AppConfig } from "./app.config.entity";
import { ApplicationOsVersion } from "./application.os.version.entity";
import { CheckOut } from "./checkout.entity";
import { Otp } from "./otp.entity";
import { PersonMetadata } from "./person.metadata.entity";
import { AuditTrail } from "./audit.trail.entity";

@Index("PK_Application", ["id"], { unique: true })
@Entity("Application", { schema: "dbo" })
export class Application {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Code", nullable: true, length: 10 })
  code: string | null;

  @Column("varchar", { name: "Code2", nullable: true, length: 2 })
  code2: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "APIKey", nullable: true, length: 255 })
  apiKey: string | null;

  @Column("varchar", { name: "SmsApiKey", nullable: true, length: 255 })
  smsApiKey: string | null;

  @Column("varchar", { name: "EmailApiKey", nullable: true, length: 255 })
  emailApiKey: string | null;

  @Column("varchar", { name: "TOTPSecretKey", nullable: true, length: 255 })
  totpSecretKey: string | null;

  @OneToMany(() => AppConfig, (appConfig) => appConfig.application)
  appConfigs: AppConfig[];

  @OneToMany(
    () => ApplicationOsVersion,
    (applicationOsVersion) => applicationOsVersion.application
  )
  applicationOsVersions: ApplicationOsVersion[];

  @OneToMany(() => CheckOut, (checkOut) => checkOut.application)
  checkOuts: CheckOut[];

  @OneToMany(() => Otp, (otp) => otp.application)
  otps: Otp[];

  @OneToMany(
    () => PersonApplication,
    (personApplication) => personApplication.application
  )
  personApplications: PersonApplication[];

  @OneToMany(() => Token, (token) => token.application)
  tokens: Token[];

  @OneToMany(
    () => TransactionFee,
    (transactionFee) => transactionFee.application
  )
  transactionFees: TransactionFee[];

  @OneToMany(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.application
  )
  transactionHeaders: TransactionHeader[];

  @OneToMany(() => UploadedFile, (uploadedFile) => uploadedFile.application)
  uploadedFiles: UploadedFile[];

  @OneToMany(
    () => PersonMetadata,
    (personMetadata) => personMetadata.application
  )
  personMetadatas: PersonMetadata[];

  @OneToMany(() => AuditTrail, (auditTrail) => auditTrail.application)
  auditTrails: AuditTrail[];
}
