import type { GroupMetadata } from '@adiwajshing/baileys/lib/Types/GroupMetadata';
import { IGroupRepository } from '@basiqa/core/engines/noweb/store/IGroupRepository';
import { NowebGroupsSchema } from '@basiqa/core/engines/noweb/store/schemas';
import { KnexPaginator } from '@basiqa/utils/Paginator';

import { NOWEBPsqlKVRepository } from './NOWEBPsqlKVRepository';

class Paginator extends KnexPaginator {
  indexes = ['id'];
}

export class PsqlGroupRepository
  extends NOWEBPsqlKVRepository<GroupMetadata>
  implements IGroupRepository
{
  protected Paginator = Paginator;

  get schema() {
    return NowebGroupsSchema;
  }
}
