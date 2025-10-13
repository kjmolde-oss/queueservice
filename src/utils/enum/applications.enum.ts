export enum ApplicationsEnum {
  TPAY = 1,
  DIGICOOP = 2,
  BIBO = 12,
  PSSLAI = 13,
  RBPAY = 15,
  MICROPAY = 16,
}
 



export const APPLICATION_NAME = {
  [ApplicationsEnum.TPAY]: 'TraxionPay', 
  [ApplicationsEnum.DIGICOOP]: 'DigiCoop', 
  [ApplicationsEnum.BIBO]: 'BIBO Super App', 
  [ApplicationsEnum.PSSLAI]: 'PSSLAI', 
  [ApplicationsEnum.RBPAY]: 'RBPay', 
  [ApplicationsEnum.MICROPAY]: 'MicroPay', 
};
