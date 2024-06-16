import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_PersonSettlementAccount", ["id"], { unique: true })
@Entity("PersonSettlementAccount", { schema: "dbo" })
export class PersonSettlementAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 150 })
  personCode: string | null;

  @Column("varchar", { name: "InstitutionCode", nullable: true, length: 50 })
  institutionCode: string | null;

  @Column("varchar", { name: "AccountName", nullable: true, length: 150 })
  accountName: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 150 })
  accountNumber: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;
}
