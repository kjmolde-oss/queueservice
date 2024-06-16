export enum EmailTemplates {
  KycApprovedEmail = `
    Hi %s, <br>
    <br>
    Your KYC request has been approved. Thank you for using the platform.
    `,
  MerchantApprovedEmail = `
    Greetings %s, <br>
    <br>
    Your merchant request has been approved. Please submit your requirements as soon
    as possible. Thank you.
  `,
  BillsPaymentReceiptEmail = `
    <b>BILLS PAYMENT CONFIRMATION</b><br><br>
    <p>Thank you for using our bills payment service, %s. We've successfully processed your
      payment with the following details:</p><br><br>
    <b>Ref No: </b>%s<br>
    <b>Biller: </b>%s<br>
    <b>Amount: </b>%s<br>
    <b>Date of Transaction: </b>%s<br>
    <b>Time of Transaction: </b>%s<br>
  `,
  BayadCenterBillsPaymentReceiptEmail = `
  <b>BILLS PAYMENT CONFIRMATION</b><br><br>
  <p>Thank you for using our bills payment service, %s. We've successfully processed your
    payment with the following details:</p><br><br>
  <b>Ref No: </b>%s<br>
  <b>Partner Ref No: </b>%s<br>
  <b>Biller: </b>%s<br>
  <b>Amount: </b>%s<br>
  <b>Date of Transaction: </b>%s<br>
  <b>Time of Transaction: </b>%s<br>
`,
  EloadReceiptEmail =  `
    Hi %s, <br>
    <br>
    You purchased %s %s load for %s with the following details: <br>
    <br>
    <b>Amount: </b>%s<br>
    <b>Date of Transaction: </b>%s<br>
    <b>Time of Transaction: </b>%s<br>

    Thank you!
  `,
  CashinEmail = `
    Hi %s,<br>
    <br>
    Your wallet has been credited the following: <br>
    <br>
    <b>Ref #: </b>%s<br>
    <b>Amount: <b>%s %s<br>
    <br>
    Thank you!
  `,
  CoopDepositRequestEmail = `
    Hello admin, <br>
    <br>
    You have new coop deposit request awaiting approval. Thank you! <br>
  `,
  CoopDepositApprovedEmail = `
    Hello admin, <br>
    <br>
    Your coop deposit request with reference number <b>%s</b> has been approved. Fund transfer request now awaiting approval. Thank you. <br>
  `,
  CoopDepositFundTransferEmail = `
    Good day, <br>
    <br>
    Your wallet has been credited the following: <br>
    <br>
    <b>Ref #: </b>%s<br>
    <b>Amount: <b>Php %s<br>
    <br>
    Thank you!
  `,
  MerchantApprovedCreationEmail = `
  Greetings <br>
  <br>
  <p>You can now create a password for your newly created account here. %s/user/change-password?code=%s</p>
  
  <br>
  Thank you.
`
}
