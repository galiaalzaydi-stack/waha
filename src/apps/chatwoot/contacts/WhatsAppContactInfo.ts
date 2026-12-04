import { public_contact_create_update_payload as Contact } from '@devlikeapro/chatwoot-sdk';
import { ContactInfo } from '@basiqa/apps/chatwoot/client/ContactConversationService';
import { AttributeKey } from '@basiqa/apps/chatwoot/const';
import { Locale } from '@basiqa/apps/chatwoot/i18n/locale';
import { BASIQASessionAPI } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { Channel } from '@basiqa/structures/channels.dto';
import { CacheAsync } from '@basiqa/utils/Cache';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import {
  isJidBroadcast,
  isJidGroup,
  isJidNewsletter,
  isJidStatusBroadcast,
  isLidUser,
  isPnUser,
  normalizeJid,
} from '@basiqa/core/utils/jids';
import { UnknownJIDFormat } from '@basiqa/apps/chatwoot/errors';
import { E164Parser } from '@basiqa/core/utils/PhoneJidNormalizer';

/**
 * Base WhatsApp contact info class
 */
abstract class ChatContactInfo implements ContactInfo {
  // Already fetched WhatsApp contact, saves a request when known
  protected contact: any = null;

  constructor(
    protected session: BASIQASessionAPI,
    protected chatId: string,
    protected locale: Locale,
  ) {}

  ChatId(): string {
    return this.chatId;
  }

  SetFetchedContact(contact: any) {
    this.contact = contact;
  }

  async LidId(): Promise<string | null> {
    return null;
  }

  async JidId(): Promise<string | null> {
    return null;
  }

  async PhoneNumberE164(): Promise<string | null> {
    return null;
  }

  async SavedName(): Promise<string | null> {
    return null;
  }

  async PushName(): Promise<string | null> {
    return null;
  }

  abstract AvatarUrl(): Promise<string | null>;

  abstract Attributes(): Promise<any>;

  abstract PublicContactCreate(): Promise<Contact>;
}

/**
 * Regular JID contact info
 */
class JidContactInfo extends ChatContactInfo {
  @CacheAsync()
  async AvatarUrl(): Promise<string> {
    return await this.session.getChatPicture(this.chatId);
  }

  @CacheAsync()
  async fetchLid() {
    return await this.session.findLIDByPN(this.chatId);
  }

  async LidId(): Promise<string | null> {
    const lid = await this.fetchLid().catch(() => null);
    return lid || null;
  }

  async JidId(): Promise<string | null> {
    return this.chatId;
  }

  async PhoneNumberE164(): Promise<string | null> {
    return E164Parser.fromJid(this.chatId);
  }

  @CacheAsync()
  async Attributes() {
    const attributes = {
      [AttributeKey.WA_CHAT_ID]: this.chatId,
      [AttributeKey.WA_JID]: this.chatId,
    };
    const lid = await this.fetchLid();
    if (lid) {
      attributes[AttributeKey.WA_LID] = lid;
    }
    return attributes;
  }

  @CacheAsync()
  async fetchContact(): Promise<any> {
    if (this.contact) {
      return this.contact;
    }
    return await this.session.getContact(this.chatId).catch(() => null);
  }

  async SavedName(): Promise<string | null> {
    const contact = await this.fetchContact();
    return contact?.name || null;
  }

  async PushName(): Promise<string | null> {
    const contact = await this.fetchContact();
    return contact?.pushName || contact?.pushname || null;
  }

  async PublicContactCreate(): Promise<Contact> {
    const contact: any = await this.fetchContact();
    const name =
      contact?.name || contact?.pushName || contact?.pushname || this.chatId;
    const phoneNumberE164 = E164Parser.fromJid(this.chatId);

    const result: Contact = {
      name: name,
      custom_attributes: {
        [AttributeKey.WA_CHAT_ID]: this.chatId,
        [AttributeKey.WA_JID]: this.chatId,
      },
      phone_number: phoneNumberE164,
    };
    result.custom_attributes = await this.Attributes();
    return result;
  }
}

/**
 * LID contact info
 */
class LidContactInfo extends ChatContactInfo {
  constructor(
    session: BASIQASessionAPI,
    chatId: string,
    locale: Locale,
    private pn: string | null = null,
  ) {
    super(session, chatId, locale);
  }

  @CacheAsync()
  async jid() {
    let pn = this.pn;
    if (!pn) {
      pn = await this.session.findPNByLid(this.chatId);
    }
    if (!pn) {
      return null;
    }
    const jid = new JidContactInfo(this.session, pn, this.locale);
    jid.SetFetchedContact(this.contact);
    return jid;
  }

  async LidId(): Promise<string | null> {
    return this.chatId;
  }

  async JidId(): Promise<string | null> {
    const jid = await this.jid();
    return jid?.ChatId() ?? null;
  }

  async PhoneNumberE164(): Promise<string | null> {
    const jid = await this.jid();
    if (!jid) {
      return null;
    }
    return await jid.PhoneNumberE164();
  }

  @CacheAsync()
  async fetchContact(): Promise<any> {
    if (this.contact) {
      return this.contact;
    }
    return await this.session.getContact(this.chatId).catch(() => null);
  }

  async SavedName(): Promise<string | null> {
    const jid = await this.jid();
    if (jid) {
      return await jid.SavedName();
    }
    const contact = await this.fetchContact();
    return contact?.name || null;
  }

  async PushName(): Promise<string | null> {
    const jid = await this.jid();
    if (jid) {
      return await jid.PushName();
    }
    const contact = await this.fetchContact();
    return contact?.pushName || contact?.pushname || null;
  }

  async AvatarUrl(): Promise<string | null> {
    const jid = await this.jid();
    if (jid) {
      return await jid.AvatarUrl();
    }
    return await this.session.getChatPicture(this.chatId);
  }

  @CacheAsync()
  async Attributes() {
    const jid = await this.jid();
    let attributes = {};
    if (jid) {
      attributes = await jid.Attributes();
    }
    attributes[AttributeKey.WA_LID] = this.chatId;
    return attributes;
  }

  async PublicContactCreate(): Promise<Contact> {
    const jid = await this.jid();
    let result;
    if (jid) {
      result = await jid.PublicContactCreate();
    } else {
      const contact: any = await this.fetchContact();
      const name =
        contact?.name || contact?.pushName || contact?.pushname || this.chatId;
      result = {
        inbox_id: 0,
        identifier: this.chatId,
        name: name,
      };
    }
    result.custom_attributes = await this.Attributes();
    return result;
  }
}

/**
 * Group contact info
 */
class GroupContactInfo extends ChatContactInfo {
  @CacheAsync()
  async AvatarUrl(): Promise<string> {
    return await this.session.getChatPicture(this.chatId);
  }

  async Attributes() {
    return {
      [AttributeKey.WA_CHAT_ID]: this.chatId,
    };
  }

  async PublicContactCreate(): Promise<Contact> {
    let name = this.chatId;
    const group: any = await this.session?.getGroup(this.chatId);
    if (group) {
      name = group.subject || group.name || group.topic || name;
      name = group.Name || name;
      const suffix = this.locale
        .key(TKey.WHATSAPP_CONTACT_GROUP_SUFFIX)
        .render();
      name = `${name} (${suffix})`;
    }

    return {
      identifier: this.chatId,
      name: name,
      custom_attributes: await this.Attributes(),
    };
  }
}

/**
 * Channel (newsletter) contact info
 */
class ChannelContactInfo extends ChatContactInfo {
  @CacheAsync()
  async AvatarUrl(): Promise<string> {
    return await this.session.getChatPicture(this.chatId);
  }

  async Attributes() {
    return {
      [AttributeKey.WA_CHAT_ID]: this.chatId,
    };
  }

  async PublicContactCreate(): Promise<Contact> {
    let name = this.chatId;
    const channel: Channel = await this.session.getChannel(this.chatId);
    if (channel) {
      name = channel.name || name;
      const suffix = this.locale
        .key(TKey.WHATSAPP_CONTACT_CHANNEL_SUFFIX)
        .render();
      name = `${name} (${suffix})`;
    }
    return {
      identifier: this.chatId,
      name: name,
      custom_attributes: await this.Attributes(),
    };
  }
}

/**
 * Status broadcast contact info
 */
class StatusContactInfo extends ChatContactInfo {
  @CacheAsync()
  async AvatarUrl(): Promise<string | null> {
    return null;
  }

  async Attributes() {
    return {
      [AttributeKey.WA_CHAT_ID]: this.chatId,
    };
  }

  async PublicContactCreate(): Promise<Contact> {
    const name = this.locale.key(TKey.WHATSAPP_CONTACT_STATUS_NAME).render();

    return {
      identifier: this.chatId,
      name: `🟢 ${name}`,
      custom_attributes: await this.Attributes(),
    };
  }
}

class BroadcastContactInfo extends ChatContactInfo {
  async Attributes() {
    return {
      [AttributeKey.WA_CHAT_ID]: this.chatId,
    };
  }

  @CacheAsync()
  async AvatarUrl(): Promise<string | null> {
    return null;
  }

  async PublicContactCreate(): Promise<Contact> {
    const name = this.locale
      .key(TKey.WHATSAPP_CONTACT_BROADCAST_SUFFIX)
      .render();

    return {
      identifier: this.chatId,
      name: `${name} (${this.chatId})`,
      custom_attributes: await this.Attributes(),
    };
  }
}

/**
 * Factory function to get the appropriate ContactInfo implementation
 * based on the chat ID type
 */
export function WhatsAppContactInfo(
  session: BASIQASessionAPI,
  chatId: string,
  locale: Locale,
  pn: string | null = null,
): ContactInfo {
  if (isJidGroup(chatId)) {
    return new GroupContactInfo(session, chatId, locale);
  } else if (isJidNewsletter(chatId)) {
    return new ChannelContactInfo(session, chatId, locale);
  } else if (isJidStatusBroadcast(chatId)) {
    return new StatusContactInfo(session, chatId, locale);
  } else if (isJidBroadcast(chatId)) {
    return new BroadcastContactInfo(session, chatId, locale);
  } else if (isLidUser(chatId)) {
    return new LidContactInfo(session, normalizeJid(chatId), locale, pn);
  } else if (isPnUser(chatId)) {
    return new JidContactInfo(session, chatId, locale);
  } else {
    throw new UnknownJIDFormat(chatId);
  }
}
