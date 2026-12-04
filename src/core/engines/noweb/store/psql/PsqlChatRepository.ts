import type { Chat } from '@adiwajshing/baileys';
import { IChatRepository } from '@basiqa/core/engines/noweb/store/IChatRepository';
import { NowebChatSchema } from '@basiqa/core/engines/noweb/store/schemas';
import { SqlChatMethods } from '@basiqa/core/engines/noweb/store/sql/SqlChatMethods';
import { NOWEBPsqlKVRepository } from '@basiqa/core/engines/noweb/store/psql/NOWEBPsqlKVRepository';
import { OverviewFilter } from '@basiqa/structures/chats.dto';
import { PaginationParams } from '@basiqa/structures/pagination.dto';
import { KnexPaginator } from '@basiqa/utils/Paginator';

class ChatPaginator extends KnexPaginator {
  indexes = ['id', 'conversationTimestamp'];
}

export class PsqlChatRepository
  extends NOWEBPsqlKVRepository<Chat>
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
