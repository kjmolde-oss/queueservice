import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonWork } from "./person.work.entity";

@Index("PK_SourceOfIncome", ["id"], { unique: true })
@Entity("SourceOfIncome", { schema: "dbo" })
export class SourceOfIncome {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(() => PersonWork, (personWork) => personWork.sourceofIncome)
  personWorks: PersonWork[];
}
