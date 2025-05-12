import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Index("PK_CallbackTracking", ["id"], { unique: true })
@Entity("CallbackTracking", { schema: "dbo" })
export class CallbackTracking {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @Column("int", { name: "FailedCashInCallback", nullable: true })
  failedCashInCallback: number | null;

  @Column("int", { name: "FailedCashOutCallback", nullable: true })
  failedCashOutCallback: number | null;

  @Column("bit", { name: "CashInCallbackInactive", nullable: true })
  cashInCallbackInactive: boolean | null;

  @Column("bit", { name: "CashOutCallbackInactive", nullable: true })
  cashOutCallbackInactive: boolean | null;

  @Column("datetime", { name: "CashInCallbackDateDeactivated", nullable: true })
  cashInCallbackDateDeactivated: Date | null;

  @Column("datetime", { name: "CashOutCallbackDateDeactivated", nullable: true })
  cashOutCallbackDateDeactivated: Date | null;

  @Column("datetime", { name: "CashInCallbackDateActivated", nullable: true })
  cashInCallbackDateActivated: Date | null;

  @Column("datetime", { name: "CashOutCallbackDateActivated", nullable: true })
  cashOutCallbackDateActivated: Date | null;
  
}
