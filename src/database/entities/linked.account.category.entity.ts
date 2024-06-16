import { 
  Column, 
  Entity, 
  Index, 
  PrimaryGeneratedColumn 
} from "typeorm";

@Index("PK_LinkedAccountCategory", ["id"], { unique: true })
@Entity("LinkedAccountCategory", { schema: "dbo" })
export class LinkedAccountCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "AccountCode", nullable: true, length: 255 })
  accountCode: string | null;
}
