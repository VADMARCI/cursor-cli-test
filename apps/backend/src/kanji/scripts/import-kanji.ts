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
    character: '一',
    meanings: ['one'],
    onyomi: ['いち', 'いつ'],
    kunyomi: ['ひと'],
    strokeCount: 1,
    level: JLPTLevel.N5,
    vocab: [
      { word: '一つ', reading: 'ひとつ', meaning: 'one thing', level: JLPTLevel.N5 },
      { word: '一人', reading: 'ひとり', meaning: 'one person', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '二',
    meanings: ['two'],
    onyomi: ['に'],
    kunyomi: ['ふた'],
    strokeCount: 2,
    level: JLPTLevel.N5,
    vocab: [
      { word: '二つ', reading: 'ふたつ', meaning: 'two things', level: JLPTLevel.N5 },
      { word: '二人', reading: 'ふたり', meaning: 'two people', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '三',
    meanings: ['three'],
    onyomi: ['さん'],
    kunyomi: ['みっ'],
    strokeCount: 3,
    level: JLPTLevel.N5,
    vocab: [
      { word: '三つ', reading: 'みっつ', meaning: 'three things', level: JLPTLevel.N5 },
      { word: '三人', reading: 'さんにん', meaning: 'three people', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '人',
    meanings: ['person', 'people'],
    onyomi: ['じん', 'にん'],
    kunyomi: ['ひと'],
    strokeCount: 2,
    level: JLPTLevel.N5,
    vocab: [
      { word: '人', reading: 'ひと', meaning: 'person', level: JLPTLevel.N5 },
      { word: '日本人', reading: 'にほんじん', meaning: 'Japanese person', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '日',
    meanings: ['day', 'sun'],
    onyomi: ['にち', 'じつ'],
    kunyomi: ['ひ', 'か'],
    strokeCount: 4,
    level: JLPTLevel.N5,
    vocab: [
      { word: '日', reading: 'ひ', meaning: 'day', level: JLPTLevel.N5 },
      { word: '日本', reading: 'にほん', meaning: 'Japan', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '月',
    meanings: ['month', 'moon'],
    onyomi: ['げつ', 'がつ'],
    kunyomi: ['つき'],
    strokeCount: 4,
    level: JLPTLevel.N5,
    vocab: [
      { word: '月', reading: 'つき', meaning: 'moon', level: JLPTLevel.N5 },
      { word: '一月', reading: 'いちがつ', meaning: 'January', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '水',
    meanings: ['water'],
    onyomi: ['すい'],
    kunyomi: ['みず'],
    strokeCount: 4,
    level: JLPTLevel.N5,
    vocab: [
      { word: '水', reading: 'みず', meaning: 'water', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '火',
    meanings: ['fire'],
    onyomi: ['か'],
    kunyomi: ['ひ'],
    strokeCount: 4,
    level: JLPTLevel.N5,
    vocab: [
      { word: '火', reading: 'ひ', meaning: 'fire', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '木',
    meanings: ['tree', 'wood'],
    onyomi: ['もく', 'ぼく'],
    kunyomi: ['き'],
    strokeCount: 4,
    level: JLPTLevel.N5,
    vocab: [
      { word: '木', reading: 'き', meaning: 'tree', level: JLPTLevel.N5 },
    ],
  },
  {
    character: '金',
    meanings: ['gold', 'money'],
    onyomi: ['きん', 'こん'],
    kunyomi: ['かね'],
    strokeCount: 8,
    level: JLPTLevel.N5,
    vocab: [
      { word: '金', reading: 'かね', meaning: 'money', level: JLPTLevel.N5 },
    ],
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
      const meanings = $row.find('td:nth-child(2)').text().split(',').map(m => m.trim());
      const onyomi = $row.find('td:nth-child(3)').text().split(',').map(o => o.trim()).filter(Boolean);
      const kunyomi = $row.find('td:nth-child(4)').text().split(',').map(k => k.trim()).filter(Boolean);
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

async function importKanji(kanjiData: KanjiData[], order: number = 0) {
  for (const data of kanjiData) {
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
