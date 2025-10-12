
export const SERVICE_QUEUE = 'SERVICE_QUEUE';

export const MAIL_QUEUE = 'MAIL_QUEUE';
export const SEND_OTP_EMAIL = 'SEND_OTP_EMAIL';
export const SEND_EMAIL = 'SEND_EMAIL';
export const SEND_EMAIL_ATTACHMENT = 'SEND_EMAIL_ATTACHMENT';
export const CONFIRM_REGISTRATION = 'CONFIRM_REGISTRATION';

export const SMS_QUEUE = 'SMS_QUEUE';
export const SEND_OTP_SMS = 'SEND_OTP_SMS';
export const SEND_SMS_MESSAGE = 'SEND_SMS_MESSAGE';

export const REDIS_CLIENT = 'REDIS_CLIENT'
export const RABBIT_SERVICE = 'RABBIT_SERVICE'

export const WALLET_QUEUE = 'WALLET_QUEUE';
export const CREDIT_TO_WALLET = 'CREDIT_TO_WALLET';

export const TASK_QUEUE = 'TASK_QUEUE';
export const NOTIFICATION_QUEUE = 'NOTIFICATION_QUEUE';
export const SEND_NOTIFICATION_TO_QUEUE = 'SendNotificationToQueue';
export const SEND_PRIVATE_NOTIFICATION_TO_QUEUE = 'SendPrivateNotificationToQueue';
export const SEND_WEBHOOK_NOTIFICATION_TO_QUEUE = 'SendWebhookNotificationToQueue';
export const SEND_INSTAPAY_POST_TO_QUEUE = 'SendInstapayPostToQueue';
export const PROCESS_GCASH_NOTIFICATION = 'ProcessGCashNotification';
export const PROCESS_DRAGONPAY_CASHIN_NOTIFICATION = 'ProcessDragonPayCashInNotification';
export const PROCESS_DRAGONPAY_CASHOUT_NOTIFICATION = 'ProcessDragonPayCashOutNotification';
export const QUERY_PENDING_GCASH_TRANSACTIONS = 'QueryPendingGCashTransactions';
export const PROCESS_GCASH_SUCCESS_CALLBACK = 'ProcessGCashSuccessCallback';
export const PROCESS_GCASH_ERROR_CALLBACK = 'ProcessGCashErrorCallback';
export const QUERY_PENDING_TRANSACTIONS = 'QueryPendingTransactions';
export const RUN_MONTHLY_ACCOUNTING_CYCLE = 'RunMonthlyAccountingCycle';
export const RUN_DAILY_ACCOUNTING_CHECKS = 'RunDailyAccountingChecks';
export const PROCESS_INSTAPAY_WEBHOOK = 'ProcessInstaPayWebhook';
export const INSTAPAY_WEBHOOK_PROCESSING = 'InstaPayWebhookProcessing';
export const TRIGGER_INSTAPAY_WEBHOOK = 'TriggerInstaPayWebhook';
export const PROCESS_BULK_DISBURSEMENT = 'ProcessBulkDisbursement';
export const QUERY_PENDING_UNIONBANK_TRANSACTIONS = 'QueryPendingUnionbankTransactions';
export const QUERY_UNPROCESSED_INSTAPAY_WEBHOOKS = 'QueryUnprocessedInstaPayWebhooks';
export const WALLET_BALANCE_UPDATED = 'WalletBalanceUpdated';
export const TRANSACTION_DEDUPLICATION = 'TransactionDeduplication';
export const RETRIGGER_TRANSACTION_CALLBACK = 'RetriggerTransactionCallback';

export const TEST_QUEUE = 'TestQueue';
export const SEND_MEMBER_LIST = 'SEND_MEMBER_LIST';
export const SEND_TRANSACTION_HISTORY_LIST = 'SEND_TRANSACTION_HISTORY_LIST';
export const UNLOCK_REDIS_SCRIPT = `
        if redis.call("get", KEYS[1]) == ARGV[1] then
          return redis.call("del", KEYS[1])
        else
          return 0
        end
      `;