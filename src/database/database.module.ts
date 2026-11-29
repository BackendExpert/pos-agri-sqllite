import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                type: 'better-sqlite3',
                database: config.get<string>('DATABASE_PATH') || 'agri-pos.sqlite',
                autoLoadEntities: true,
                synchronize: true,
                logging: true,
                prepareDatabase: (db) => {
                    db.pragma('foreign_keys = ON');
                    db.pragma('journal_mode = WAL');
                },
            }),
        }),
    ],
})
export class DatabaseModule {}