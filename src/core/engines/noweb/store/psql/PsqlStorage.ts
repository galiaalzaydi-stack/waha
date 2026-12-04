import { IChatRepository } from '@basiqa/core/engines/noweb/store/IChatRepository';
import { IContactRepository } from '@basiqa/core/engines/noweb/store/IContactRepository';
import { IGroupRepository } from '@basiqa/core/engines/noweb/store/IGroupRepository';
import { ILabelAssociationRepository } from '@basiqa/core/engines/noweb/store/ILabelAssociationsRepository';
import { ILabelsRepository } from '@basiqa/core/engines/noweb/store/ILabelsRepository';
import { IMessagesRepository } from '@basiqa/core/engines/noweb/store/IMessagesRepository';
import { INowebGroupMemberTagsRepository } from '@basiqa/core/engines/noweb/store/INowebGroupMemberTagsRepository';
import { INowebLidPNRepository } from '@basiqa/core/engines/noweb/store/INowebLidPNRepository';
import { PsqlGroupMemberTagsRepository } from '@basiqa/core/engines/noweb/store/psql/PsqlGroupMemberTagsRepository';
import { INowebStorage } from '@basiqa/core/engines/noweb/store/INowebStorage';
import { Migrations } from '@basiqa/core/engines/noweb/store/schemas';
import { PsqlChatRepository } from '@basiqa/core/engines/noweb/store/psql/PsqlChatRepository';
import { PsqlContactRepository } from '@basiqa/core/engines/noweb/store/psql/PsqlContactRepository';
import { PsqlGroupRepository } from '@basiqa/core/engines/noweb/store/psql/PsqlGroupRepository';
import { PsqlLidPNRepository } from '@basiqa/core/engines/noweb/store/psql/PsqLidPNRepository';
import { PsqlLabelAssociationsRepository } from '@basiqa/core/engines/noweb/store/psql/PsqlLabelAssociationsRepository';
import { PsqlLabelsRepository } from '@basiqa/core/engines/noweb/store/psql/PsqlLabelsRepository';
import { PsqlMessagesRepository } from '@basiqa/core/engines/noweb/store/psql/PsqlMessagesRepository';
import Knex from 'knex';

export class PsqlStorage extends INowebStorage {
  private lidRepository: INowebLidPNRepository | null = null;

  constructor(private knex: Knex.Knex) {
    super();
  }

  async init() {
    await this.migrate();
  }

  private migrate() {
    return this.migration0001init();
  }

  private async migration0001init() {
    for (const migration of Migrations) {
      await this.knex.raw(migration);
    }
  }

  async close() {
    return this.knex.destroy();
  }

  getContactsRepository(): IContactRepository {
    return new PsqlContactRepository(this.knex);
  }

  getChatRepository(): IChatRepository {
    return new PsqlChatRepository(this.knex);
  }

  getGroupRepository(): IGroupRepository {
    return new PsqlGroupRepository(this.knex);
  }

  getMessagesRepository(): IMessagesRepository {
    return new PsqlMessagesRepository(this.knex, this.getLidRepository());
  }

  getLabelsRepository(): ILabelsRepository {
    return new PsqlLabelsRepository(this.knex);
  }

  getLabelAssociationRepository(): ILabelAssociationRepository {
    return new PsqlLabelAssociationsRepository(this.knex);
  }

  getGroupMemberTagsRepository(): INowebGroupMemberTagsRepository {
    return new PsqlGroupMemberTagsRepository(this.knex);
  }

  getLidPNRepository(): INowebLidPNRepository {
    return this.getLidRepository();
  }

  private getLidRepository(): INowebLidPNRepository {
    if (!this.lidRepository) {
      this.lidRepository = new PsqlLidPNRepository(this.knex);
    }
    return this.lidRepository;
  }
}
