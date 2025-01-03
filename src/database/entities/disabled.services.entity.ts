import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";

@Index("PK_DisabledServices", ["id"], { unique: true })
@Entity("DisabledServices", { schema: "dbo" })
export class DisabledServices {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  /* AGG, MER, TXN */
  @Column("varchar", {
    name: "Type",
    nullable: true,
    length: 50,
  })
  type: string | null;

  /* 
  AGG => 3-digit aggregator code
  MER => merchant id
  TXN => 3-digit aggregator code + transaction type (10, 20, 30, 40, 70)
  */
  @Column("varchar", {
    name: "Service",
    nullable: true,
    length: 150,
  })
  service: string | null;

  @Column("bigint", { name: "DisabledByID", nullable: true })
  disabledById: number | null;

  @ManyToOne(
    () => User,
    (user) => user.disabledServices
  )
  @JoinColumn([{ name: "DisabledByID", referencedColumnName: "id" }])
  disabledBy: User;

  @Column("datetime", { name: "DateTimeDisabled", nullable: true })
  dateTimeDisabled: Date | null;
}
