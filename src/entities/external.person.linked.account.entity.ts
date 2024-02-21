import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ExternalAccountType } from "./external.account.type.entity";

@Index("PK_crypto_PersonLinkedAccount", ["id"], { unique: true })
@Entity("external_PersonLinkedAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ExternalPersonLinkedAccount {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 255 })
  accountNumber: string | null;

  @Column("varchar", {
    name: "AuthenticationToken",
    nullable: true,
    length: 255,
  })
  authenticationToken: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("datetime", { name: "DateCreated", nullable: true })
  dateCreated: Date | null;

  @ManyToOne(
    () => ExternalAccountType,
    (externalAccountType) => externalAccountType.externalPersonLinkedAccounts
  )
  @JoinColumn([
    { name: "AccountTypeID", referencedColumnName: "accountTypeId" },
  ])
  accountType: ExternalAccountType;
}
