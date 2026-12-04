import type { GroupMetadata } from '@adiwajshing/baileys/lib/Types/GroupMetadata';
import { IGroupRepository } from '@basiqa/core/engines/noweb/store/IGroupRepository';
import { NowebGroupsSchema } from '@basiqa/core/engines/noweb/store/schemas';
import { KnexPaginator } from '@basiqa/utils/Paginator';

import { NOWEBSqlite3KVRepository } from './NOWEBSqlite3KVRepository';

class Paginator extends KnexPaginator {
  indexes = ['id'];
}

export class Sqlite3GroupRepository
  extends NOWEBSqlite3KVRepository<GroupMetadata>
  implements IGroupRepository
{
  protected Paginator = Paginator;

  get schema() {
    return NowebGroupsSchema;
  }
}
