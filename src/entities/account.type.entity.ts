import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_AccountType", ["accountTypeId"], { unique: true })
@Entity("AccountType", { schema: "dbo", database: "TraxionPayCoreDB" })

export class AccountType {
  @PrimaryGeneratedColumn({ type: "int", name: "AccountTypeID" })
  accountTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 128 })
  name: string | null;
}
