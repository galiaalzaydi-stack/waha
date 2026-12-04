import { BASIQASessionStatus, WAMessageAck } from '@basiqa/structures/enums.dto';

export function SessionStatusEmoji(status: BASIQASessionStatus): string {
  switch (status) {
    case BASIQASessionStatus.STOPPED:
      return '⚠️';
    case BASIQASessionStatus.STARTING:
      return '⏳';
    case BASIQASessionStatus.SCAN_QR_CODE:
      return '⚠️';
    case BASIQASessionStatus.WORKING:
      return '🟢';
    case BASIQASessionStatus.FAILED:
      return '🛑';
    default:
      return '❓';
  }
}

export function MessageAckEmoji(ack: WAMessageAck) {
  switch (ack) {
    case WAMessageAck.ERROR:
      return '❌';
    case WAMessageAck.PENDING:
      return '⏳';
    case WAMessageAck.SERVER:
      return '✔️';
    case WAMessageAck.DEVICE:
      return '✔️';
    case WAMessageAck.READ:
      return '✅';
    case WAMessageAck.PLAYED:
      return '✅';
    default:
      return '❔';
  }
}
