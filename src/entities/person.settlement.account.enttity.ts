import { Column, Entity, Index } from "typeorm";

@Index("PK_PersonSettlementAccount", ["id"], { unique: true })
@Entity("PersonSettlementAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PersonSettlementAccount {
  @Column("bigint", { primary: true, name: "ID" })
  id: string;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 128 })
  personCode: string | null;

  @Column("varchar", { name: "InstitutionCode", nullable: true, length: 10 })
  institutionCode: string | null;

  @Column("varchar", { name: "AccountName", nullable: true, length: 50 })
  accountName: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 20 })
  accountNumber: string | null;

  @Column("tinyint", { name: "IsActive", nullable: true })
  isActive: number | null;
}
