import { PrismaClient, JLPTLevel } from '@prisma/client';
import axios from 'axios';
import * as cheerio from 'cheerio';

const prisma = new PrismaClient();

interface KanjiData {
  character: string;
  meanings: string[];
  onyomi: string[];
  kunyomi: string[];
  strokeCount: number;
  level: JLPTLevel;
  vocab?: Array<{
    word: string;
    reading: string;
    meaning: string;
    level?: JLPTLevel;
  }>;
}

// Basic N5 kanji data - this would normally be scraped from the URLs
const basicN5Kanji: KanjiData[] = [
  {
    character: '分',
    meanings: ['minute', 'part', 'divide'],
    onyomi: ['ぶん', 'ふん'],
    kunyomi: ['わ'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '日',
    meanings: ['day', 'sun'],
    onyomi: ['にち', 'じつ'],
    kunyomi: ['ひ', 'か'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '一',
    meanings: ['one'],
    onyomi: ['いち', 'いつ'],
    kunyomi: ['ひと'],
    strokeCount: 1,
    level: JLPTLevel.N5,
  },
  {
    character: '国',
    meanings: ['country'],
    onyomi: ['こく'],
    kunyomi: ['くに'],
    strokeCount: 8,
    level: JLPTLevel.N5,
  },
  {
    character: '人',
    meanings: ['person', 'people'],
    onyomi: ['じん', 'にん'],
    kunyomi: ['ひと'],
    strokeCount: 2,
    level: JLPTLevel.N5,
  },
  {
    character: '年',
    meanings: ['year'],
    onyomi: ['ねん'],
    kunyomi: ['とし'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '大',
    meanings: ['big', 'large'],
    onyomi: ['だい', 'たい'],
    kunyomi: ['おお'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '十',
    meanings: ['ten'],
    onyomi: ['じゅう'],
    kunyomi: ['とお'],
    strokeCount: 2,
    level: JLPTLevel.N5,
  },
  {
    character: '二',
    meanings: ['two'],
    onyomi: ['に'],
    kunyomi: ['ふた'],
    strokeCount: 2,
    level: JLPTLevel.N5,
  },
  {
    character: '本',
    meanings: ['book', 'origin'],
    onyomi: ['ほん'],
    kunyomi: ['もと'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '中',
    meanings: ['middle', 'inside'],
    onyomi: ['ちゅう'],
    kunyomi: ['なか'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '長',
    meanings: ['long', 'leader'],
    onyomi: ['ちょう'],
    kunyomi: ['なが'],
    strokeCount: 8,
    level: JLPTLevel.N5,
  },
  {
    character: '出',
    meanings: ['exit', 'go out'],
    onyomi: ['しゅつ'],
    kunyomi: ['で', 'だ'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '三',
    meanings: ['three'],
    onyomi: ['さん'],
    kunyomi: ['みっ'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '時',
    meanings: ['time', 'hour'],
    onyomi: ['じ'],
    kunyomi: ['とき'],
    strokeCount: 10,
    level: JLPTLevel.N5,
  },
  {
    character: '行',
    meanings: ['go', 'do'],
    onyomi: ['こう', 'ぎょう'],
    kunyomi: ['い', 'ゆ'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '見',
    meanings: ['see', 'look'],
    onyomi: ['けん'],
    kunyomi: ['み'],
    strokeCount: 7,
    level: JLPTLevel.N5,
  },
  {
    character: '月',
    meanings: ['month', 'moon'],
    onyomi: ['げつ', 'がつ'],
    kunyomi: ['つき'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '後',
    meanings: ['after', 'behind'],
    onyomi: ['ご', 'こう'],
    kunyomi: ['あと', 'うし'],
    strokeCount: 9,
    level: JLPTLevel.N5,
  },
  {
    character: '前',
    meanings: ['before', 'front'],
    onyomi: ['ぜん'],
    kunyomi: ['まえ'],
    strokeCount: 9,
    level: JLPTLevel.N5,
  },
  {
    character: '生',
    meanings: ['life', 'birth'],
    onyomi: ['せい', 'しょう'],
    kunyomi: ['い', 'う', 'なま'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '五',
    meanings: ['five'],
    onyomi: ['ご'],
    kunyomi: ['いつ'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '間',
    meanings: ['interval', 'space'],
    onyomi: ['かん', 'けん'],
    kunyomi: ['あいだ', 'ま'],
    strokeCount: 12,
    level: JLPTLevel.N5,
  },
  {
    character: '上',
    meanings: ['above', 'up'],
    onyomi: ['じょう', 'しょう'],
    kunyomi: ['うえ', 'あ'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '東',
    meanings: ['east'],
    onyomi: ['とう'],
    kunyomi: ['ひがし'],
    strokeCount: 8,
    level: JLPTLevel.N5,
  },
  {
    character: '四',
    meanings: ['four'],
    onyomi: ['し'],
    kunyomi: ['よん', 'よっ'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '今',
    meanings: ['now'],
    onyomi: ['こん', 'きん'],
    kunyomi: ['いま'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '金',
    meanings: ['gold', 'money'],
    onyomi: ['きん', 'こん'],
    kunyomi: ['かね'],
    strokeCount: 8,
    level: JLPTLevel.N5,
  },
  {
    character: '九',
    meanings: ['nine'],
    onyomi: ['きゅう', 'く'],
    kunyomi: ['ここの'],
    strokeCount: 2,
    level: JLPTLevel.N5,
  },
  {
    character: '入',
    meanings: ['enter'],
    onyomi: ['にゅう'],
    kunyomi: ['はい', 'い'],
    strokeCount: 2,
    level: JLPTLevel.N5,
  },
  {
    character: '学',
    meanings: ['study', 'learning'],
    onyomi: ['がく'],
    kunyomi: ['まな'],
    strokeCount: 8,
    level: JLPTLevel.N5,
  },
  {
    character: '高',
    meanings: ['high', 'expensive'],
    onyomi: ['こう'],
    kunyomi: ['たか'],
    strokeCount: 10,
    level: JLPTLevel.N5,
  },
  {
    character: '円',
    meanings: ['circle', 'yen'],
    onyomi: ['えん'],
    kunyomi: ['まる'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '子',
    meanings: ['child'],
    onyomi: ['し', 'す'],
    kunyomi: ['こ'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '外',
    meanings: ['outside', 'foreign'],
    onyomi: ['がい', 'げ'],
    kunyomi: ['そと', 'はず'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '八',
    meanings: ['eight'],
    onyomi: ['はち'],
    kunyomi: ['やっ', 'よう'],
    strokeCount: 2,
    level: JLPTLevel.N5,
  },
  {
    character: '六',
    meanings: ['six'],
    onyomi: ['ろく'],
    kunyomi: ['むっ', 'むい'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '下',
    meanings: ['below', 'down'],
    onyomi: ['か', 'げ'],
    kunyomi: ['した', 'さ', 'くだ'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '来',
    meanings: ['come'],
    onyomi: ['らい'],
    kunyomi: ['く', 'き'],
    strokeCount: 7,
    level: JLPTLevel.N5,
  },
  {
    character: '気',
    meanings: ['spirit', 'mood'],
    onyomi: ['き', 'け'],
    kunyomi: ['いき'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '小',
    meanings: ['small', 'little'],
    onyomi: ['しょう'],
    kunyomi: ['ちい', 'こ', 'お'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '七',
    meanings: ['seven'],
    onyomi: ['しち'],
    kunyomi: ['なな', 'なっ'],
    strokeCount: 2,
    level: JLPTLevel.N5,
  },
  {
    character: '山',
    meanings: ['mountain'],
    onyomi: ['さん', 'ざん'],
    kunyomi: ['やま'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '話',
    meanings: ['talk', 'speech'],
    onyomi: ['わ'],
    kunyomi: ['はなし', 'はな'],
    strokeCount: 13,
    level: JLPTLevel.N5,
  },
  {
    character: '女',
    meanings: ['woman', 'female'],
    onyomi: ['じょ', 'にょ', 'にょう'],
    kunyomi: ['おんな', 'め'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '北',
    meanings: ['north'],
    onyomi: ['ほく'],
    kunyomi: ['きた'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '午',
    meanings: ['noon'],
    onyomi: ['ご'],
    kunyomi: [],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '百',
    meanings: ['hundred'],
    onyomi: ['ひゃく'],
    kunyomi: ['もも'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '書',
    meanings: ['write', 'book'],
    onyomi: ['しょ'],
    kunyomi: ['か'],
    strokeCount: 10,
    level: JLPTLevel.N5,
  },
  {
    character: '先',
    meanings: ['before', 'ahead'],
    onyomi: ['せん'],
    kunyomi: ['さき'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '名',
    meanings: ['name'],
    onyomi: ['めい', 'みょう'],
    kunyomi: ['な'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '川',
    meanings: ['river'],
    onyomi: ['せん'],
    kunyomi: ['かわ'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '千',
    meanings: ['thousand'],
    onyomi: ['せん'],
    kunyomi: ['ち'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '水',
    meanings: ['water'],
    onyomi: ['すい'],
    kunyomi: ['みず'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '半',
    meanings: ['half'],
    onyomi: ['はん'],
    kunyomi: ['なか'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '男',
    meanings: ['man', 'male'],
    onyomi: ['だん', 'なん'],
    kunyomi: ['おとこ'],
    strokeCount: 7,
    level: JLPTLevel.N5,
  },
  {
    character: '西',
    meanings: ['west'],
    onyomi: ['せい', 'さい'],
    kunyomi: ['にし'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '電',
    meanings: ['electricity'],
    onyomi: ['でん'],
    kunyomi: [],
    strokeCount: 13,
    level: JLPTLevel.N5,
  },
  {
    character: '校',
    meanings: ['school'],
    onyomi: ['こう'],
    kunyomi: [],
    strokeCount: 10,
    level: JLPTLevel.N5,
  },
  {
    character: '語',
    meanings: ['word', 'language'],
    onyomi: ['ご'],
    kunyomi: ['かた'],
    strokeCount: 14,
    level: JLPTLevel.N5,
  },
  {
    character: '土',
    meanings: ['soil', 'earth'],
    onyomi: ['ど', 'と'],
    kunyomi: ['つち'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '木',
    meanings: ['tree', 'wood'],
    onyomi: ['もく', 'ぼく'],
    kunyomi: ['き'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '聞',
    meanings: ['hear', 'listen'],
    onyomi: ['ぶん', 'もん'],
    kunyomi: ['き'],
    strokeCount: 14,
    level: JLPTLevel.N5,
  },
  {
    character: '食',
    meanings: ['eat', 'food'],
    onyomi: ['しょく', 'じき'],
    kunyomi: ['た', 'く'],
    strokeCount: 9,
    level: JLPTLevel.N5,
  },
  {
    character: '車',
    meanings: ['car', 'vehicle'],
    onyomi: ['しゃ'],
    kunyomi: ['くるま'],
    strokeCount: 7,
    level: JLPTLevel.N5,
  },
  {
    character: '何',
    meanings: ['what'],
    onyomi: ['か'],
    kunyomi: ['なに', 'なん'],
    strokeCount: 7,
    level: JLPTLevel.N5,
  },
  {
    character: '南',
    meanings: ['south'],
    onyomi: ['なん', 'な'],
    kunyomi: ['みなみ'],
    strokeCount: 9,
    level: JLPTLevel.N5,
  },
  {
    character: '万',
    meanings: ['ten thousand'],
    onyomi: ['まん', 'ばん'],
    kunyomi: ['よろず'],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '毎',
    meanings: ['every'],
    onyomi: ['まい'],
    kunyomi: [],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '白',
    meanings: ['white'],
    onyomi: ['はく', 'びゃく'],
    kunyomi: ['しろ', 'しら'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '天',
    meanings: ['heaven', 'sky'],
    onyomi: ['てん'],
    kunyomi: ['あま', 'あめ'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '母',
    meanings: ['mother'],
    onyomi: ['ぼ'],
    kunyomi: ['はは'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '火',
    meanings: ['fire'],
    onyomi: ['か'],
    kunyomi: ['ひ'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '右',
    meanings: ['right'],
    onyomi: ['う', 'ゆう'],
    kunyomi: ['みぎ'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '読',
    meanings: ['read'],
    onyomi: ['どく', 'とう', 'とく'],
    kunyomi: ['よ'],
    strokeCount: 14,
    level: JLPTLevel.N5,
  },
  {
    character: '友',
    meanings: ['friend'],
    onyomi: ['ゆう'],
    kunyomi: ['とも'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '左',
    meanings: ['left'],
    onyomi: ['さ'],
    kunyomi: ['ひだり'],
    strokeCount: 5,
    level: JLPTLevel.N5,
  },
  {
    character: '休',
    meanings: ['rest', 'holiday'],
    onyomi: ['きゅう'],
    kunyomi: ['やす'],
    strokeCount: 6,
    level: JLPTLevel.N5,
  },
  {
    character: '父',
    meanings: ['father'],
    onyomi: ['ふ'],
    kunyomi: ['ちち'],
    strokeCount: 4,
    level: JLPTLevel.N5,
  },
  {
    character: '々',
    meanings: ['repetition mark'],
    onyomi: [],
    kunyomi: [],
    strokeCount: 3,
    level: JLPTLevel.N5,
  },
  {
    character: '雨',
    meanings: ['rain'],
    onyomi: ['う'],
    kunyomi: ['あめ', 'あま'],
    strokeCount: 8,
    level: JLPTLevel.N5,
  },
];

async function scrapeJLPTKanji(level: 'N5' | 'N4' | 'N3'): Promise<KanjiData[]> {
  const url = `https://jlptsensei.com/jlpt-${level.toLowerCase()}-kanji-list/`;

  try {
    console.log(`Scraping ${level} kanji from ${url}...`);
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(response.data);
    const kanjiList: KanjiData[] = [];

    // This is a simplified parser - actual implementation would need to be adjusted
    // based on the actual HTML structure of jlptsensei.com
    $('table.kanji-table tr').each((index, element) => {
      if (index === 0) return; // Skip header

      const $row = $(element);
      const character = $row.find('td:nth-child(1)').text().trim();
      const meanings = $row
        .find('td:nth-child(2)')
        .text()
        .split(',')
        .map((m) => m.trim());
      const onyomi = $row
        .find('td:nth-child(3)')
        .text()
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
      const kunyomi = $row
        .find('td:nth-child(4)')
        .text()
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      const strokeCount = parseInt($row.find('td:nth-child(5)').text().trim()) || 0;

      if (character) {
        kanjiList.push({
          character,
          meanings,
          onyomi,
          kunyomi,
          strokeCount,
          level: level as JLPTLevel,
        });
      }
    });

    console.log(`Found ${kanjiList.length} kanji for ${level}`);
    return kanjiList;
  } catch (error) {
    console.error(`Error scraping ${level}:`, error.message);
    return [];
  }
}

async function importKanji(kanjiData: KanjiData[], orderOffset: number = 0) {
  for (let index = 0; index < kanjiData.length; index++) {
    const data = kanjiData[index];
    const order = orderOffset + index;
    const { vocab, level, ...kanjiFields } = data;

    try {
      // Check if kanji already exists
      const existing = await prisma.kanji.findUnique({
        where: { character: data.character },
      });

      let kanji;
      if (existing) {
        // Update existing kanji
        kanji = await prisma.kanji.update({
          where: { id: existing.id },
          data: {
            ...kanjiFields,
          },
          include: { levels: true },
        });

        // Check if level already exists
        const existingLevel = await prisma.kanjiLevel.findUnique({
          where: {
            kanjiId_level: {
              kanjiId: kanji.id,
              level,
            },
          },
        });

        if (!existingLevel) {
          await prisma.kanjiLevel.create({
            data: { kanjiId: kanji.id, level, order },
          });
        } else {
          await prisma.kanjiLevel.update({
            where: { id: existingLevel.id },
            data: { order },
          });
        }
      } else {
        // Create new kanji
        kanji = await prisma.kanji.create({
          data: {
            ...kanjiFields,
            levels: {
              create: { level, order },
            },
          },
          include: { levels: true },
        });
      }

      // Add vocabulary
      if (vocab && vocab.length > 0) {
        for (const v of vocab) {
          // Check if vocab already exists
          const existingVocab = await prisma.kanjiVocab.findFirst({
            where: {
              kanjiId: kanji.id,
              word: v.word,
            },
          });

          if (!existingVocab) {
            await prisma.kanjiVocab.create({
              data: {
                kanjiId: kanji.id,
                ...v,
              },
            });
          }
        }
      }

      console.log(`Imported kanji: ${data.character}`);
    } catch (error) {
      console.error(`Error importing kanji ${data.character}:`, error.message);
    }
  }
}

async function main() {
  console.log('Starting kanji import...');

  try {
    // Try to scrape from URLs, fallback to basic data
    let n5Kanji = await scrapeJLPTKanji('N5');
    if (n5Kanji.length === 0) {
      console.log('Using basic N5 kanji data...');
      n5Kanji = basicN5Kanji;
    }

    // Import N5 kanji
    await importKanji(n5Kanji, 0);

    // Try to scrape N4 and N3
    const n4Kanji = await scrapeJLPTKanji('N4');
    if (n4Kanji.length > 0) {
      await importKanji(n4Kanji, 0);
    }

    const n3Kanji = await scrapeJLPTKanji('N3');
    if (n3Kanji.length > 0) {
      await importKanji(n3Kanji, 0);
    }

    console.log('Kanji import completed!');
  } catch (error) {
    console.error('Error during import:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
