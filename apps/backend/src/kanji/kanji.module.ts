import { Module } from '@nestjs/common';
import { KanjiService } from './kanji.service';
import { KanjiController } from './kanji.controller';

@Module({
  providers: [KanjiService],
  controllers: [KanjiController],
  exports: [KanjiService],
})
export class KanjiModule {}
