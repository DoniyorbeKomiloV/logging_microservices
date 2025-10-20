import { Injectable, Logger } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { LogEntry } from '../../../helper/log.interface';
@Injectable()
export class LogService {
  private readonly logger = new Logger(LogService.name);

  constructor(private readonly elasticsearchService: ElasticsearchService) {}

  async createLog(log: LogEntry) {
    this.logger.log(`📥 Received log: ${JSON.stringify(log)}`);

    try {
      const response = await this.elasticsearchService.index<LogEntry>({
        index: 'app-logs',
        document: {
          ...log,
          timestamp: log.timestamp || new Date().toISOString(),
        },
      });
      this.logger.log('✅ Log indexed successfully');
      return { success: true, response };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('❌ Error indexing log', error.stack);
      return { success: false, error: error.message };
    }
  }

  async searchLogs(query: string): Promise<LogEntry[]> {
    try {
      const result = await this.elasticsearchService.search<LogEntry>({
        index: 'app-logs',
        query: {
          multi_match: {
            query,
            fields: ['message', 'context', 'service', 'metadata.path'],
          },
        },
      });

      // ✅ Properly typed
      return result.hits.hits
        .map((hit) => hit._source)
        .filter((src): src is LogEntry => !!src);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('❌ Error searching logs', error.stack);
      return [];
    }
  }
}
