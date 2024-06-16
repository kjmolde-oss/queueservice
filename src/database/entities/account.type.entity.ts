import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonLinkedAccount } from "./person.linked.account.entity";
import { ExternalPersonLinkedAccount } from "./external.person.linked.account.entity";
import { InstitutionAccountType } from "./institution.account.type.entity";

@Index("PK_AccountType", ["id"], { unique: true })
@Entity("AccountType", { schema: "dbo" })
export class AccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 128 })
  name: string | null;

  @OneToMany(
    () => ExternalPersonLinkedAccount,
    (externalPersonLinkedAccount) => externalPersonLinkedAccount.accountType
  )
  externalPersonLinkedAccounts: ExternalPersonLinkedAccount[];

  @OneToMany(
    () => InstitutionAccountType,
    (institutionAccountType) => institutionAccountType.accountType
  )
  institutionAccountTypes: InstitutionAccountType[];

  @OneToMany(
    () => PersonLinkedAccount,
    (personLinkedAccount) => personLinkedAccount.accountType
  )
  personLinkedAccounts: PersonLinkedAccount[];
}
