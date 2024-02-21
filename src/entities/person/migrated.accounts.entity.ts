import { Column, Entity, Index } from "typeorm";

@Index("PK_MigratedAccounts", ["personId"], { unique: true })
@Entity("MigratedAccounts", { schema: "dbo", database: "TraxionPersonDB" })
export class MigratedAccounts {
  @Column("int", { primary: true, name: "PersonID" })
  personId: number;

  @Column("int", { name: "Validator", nullable: true })
  validator: number | null;
}
