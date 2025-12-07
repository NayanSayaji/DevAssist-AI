import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigService } from './config.service';
import { DbConnectionService } from './services/db-connection.service';

@Global()
@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: ['.env'],
            isGlobal: true,
        }),
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule], // Import ConfigModule to access ConfigService
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                // Create AppConfigService instance from ConfigService
                const appConfigService = new AppConfigService(configService);
                return DbConnectionService.getTypeOrmConfig(appConfigService);
            },
        }),
    ],
    providers: [
        ConfigService,
        AppConfigService,
        DbConnectionService,
    ],
    exports: [AppConfigService, DbConnectionService, TypeOrmModule],
})
export class AppConfigModule { }
