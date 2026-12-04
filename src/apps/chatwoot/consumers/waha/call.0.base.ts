import { CallData } from '@basiqa/structures/calls.dto';
import { MessageSource } from '@basiqa/structures/responses.dto';
import { SerializeMessageKey } from '@basiqa/core/utils/ids';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import { MessageBaseHandlerPayload } from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { EngineHelper } from '@basiqa/apps/chatwoot/basiqa';

export function ShouldProcessCall(event: { payload: CallData }): boolean {
  if (event.payload.isGroup) {
    // No group calls for now
    // GroupJID (group-jid tag) is empty in all cases
    // and the "call" appears in the 1-1 chat
    // with the participant who started the call
    return false;
  }
  return true;
}

// The MessageBaseHandler works on top of "MessageBase",
// but we need the call original properties, so we keep it here
export type CallMessagePayload = CallData &
  MessageBaseHandlerPayload & { callId: string };

const SUFFIX = {
  [BASIQAEvents.CALL_RECEIVED]: '0',
  [BASIQAEvents.CALL_ACCEPTED]: '1',
  [BASIQAEvents.CALL_REJECTED]: '2',
};
type Events = keyof typeof SUFFIX;

/**
 * So we can reference from "accepted" or "rejected" to the first one, "received"
 * and "reply" to it
 */
export function BuildFakeCallMessageId(id: string, event: Events) {
  return id + SUFFIX[event];
}

export function BuildCallMessagePayload(
  call: CallData,
  event: Events,
): CallMessagePayload {
  const key = {
    fromMe: false,
    remoteJid: EngineHelper.CallChatID(call),
    id: BuildFakeCallMessageId(call.id, event),
  };
  const id = SerializeMessageKey(key);
  return {
    ...call,
    callId: call.id,
    id: id,
    // Use the "Creator" one if there's any
    from: EngineHelper.CallChatID(call),
    fromMe: false,
    source: MessageSource.APP,
  };
}
