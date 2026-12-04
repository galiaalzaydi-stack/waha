import type { Chat } from '@adiwajshing/baileys';
import { NowebChatSchema } from '@basiqa/core/engines/noweb/store/schemas';
import { SqlChatMethods } from '@basiqa/core/engines/noweb/store/sql/SqlChatMethods';
import { OverviewFilter } from '@basiqa/structures/chats.dto';
import { PaginationParams } from '@basiqa/structures/pagination.dto';
import { KnexPaginator } from '@basiqa/utils/Paginator';

import { IChatRepository } from '../IChatRepository';
import { NOWEBSqlite3KVRepository } from './NOWEBSqlite3KVRepository';

class ChatPaginator extends KnexPaginator {
  indexes = ['id', 'conversationTimestamp'];
}

export class Sqlite3ChatRepository
  extends NOWEBSqlite3KVRepository<Chat>
  implements IChatRepository
{
  protected Paginator = ChatPaginator;

  get schema() {
    return NowebChatSchema;
  }

  get methods() {
    return new SqlChatMethods(this);
  }

  getAllWithMessages(
    pagination: PaginationParams,
    broadcast: boolean,
    filter?: OverviewFilter,
    merge?: boolean,
  ): Promise<Chat[]> {
    return this.methods.getAllWithMessages(
      pagination,
      broadcast,
      filter,
      merge,
    );
  }
}
