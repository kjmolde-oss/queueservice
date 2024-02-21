import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("InstitutionAcronym", { schema: "dbo", database: "TraxionPayCoreDB" })
export class InstitutionAcronym {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "BankAcronym", nullable: true, length: 100 })
  bankAcronym: string | null;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;
}
