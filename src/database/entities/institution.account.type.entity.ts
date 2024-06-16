import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";
import { AccountType } from "./account.type.entity";

@Index("PK_InstitutionAccountType", ["id"], { unique: true })
@Entity("InstitutionAccountType", { schema: "dbo" })
export class InstitutionAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.institutionAccountTypes
  )
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => AccountType,
    (accountType) => accountType.institutionAccountTypes
  )
  @JoinColumn([{ name: "AccountTypeID", referencedColumnName: "id" }])
  accountType: AccountType;

  @Column("bigint", { name: "AccountTypeID", nullable: true })
  accountTypeId: number | null;
}
