import type { Contact } from '@adiwajshing/baileys';
import { IContactRepository } from '@basiqa/core/engines/noweb/store/IContactRepository';
import { NowebContactSchema } from '@basiqa/core/engines/noweb/store/schemas';
import { KnexPaginator } from '@basiqa/utils/Paginator';

import { NOWEBPsqlKVRepository } from './NOWEBPsqlKVRepository';

class ContactPaginator extends KnexPaginator {
  indexes = ['id'];
}

export class PsqlContactRepository
  extends NOWEBPsqlKVRepository<Contact>
  implements IContactRepository
{
  protected Paginator = ContactPaginator;

  get schema() {
    return NowebContactSchema;
  }
}
