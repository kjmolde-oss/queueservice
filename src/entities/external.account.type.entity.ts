import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ExternalPersonLinkedAccount } from "./external.person.linked.account.entity";

@Index("PK_crypto_AccountType", ["accountTypeId"], { unique: true })
@Entity("external_AccountType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ExternalAccountType {
  @PrimaryGeneratedColumn({ type: "int", name: "AccountTypeID" })
  accountTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @OneToMany(
    () => ExternalPersonLinkedAccount,
    (externalPersonLinkedAccount) => externalPersonLinkedAccount.accountType
  )
  externalPersonLinkedAccounts: ExternalPersonLinkedAccount[];
}
