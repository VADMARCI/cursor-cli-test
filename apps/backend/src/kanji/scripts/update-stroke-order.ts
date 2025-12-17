import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

/**
 * Get Unicode code point for a kanji character
 * Returns lowercase hex (e.g., "0672c" for 本) to match KanjiVG file naming convention
 */
function getUnicodeCodePoint(character: string): string {
  const codePoint = character.codePointAt(0);
  if (!codePoint) return '';
  return codePoint.toString(16).toLowerCase().padStart(5, '0');
}

/**
 * Fetch stroke order SVG paths from KanjiVG
 * KanjiVG is the same source that kanji-companion.com uses
 * This extracts SVG paths directly, similar to how kanji-companion.com renders them
 */
async function fetchKanjiVGStrokes(character: string): Promise<string[] | null> {
  const unicode = getUnicodeCodePoint(character);
  if (!unicode) return null;

  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${unicode}.svg`;

  try {
    console.log(`Fetching stroke data for ${character} (U+${unicode})...`);

    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        Accept: 'application/xml, text/xml, image/svg+xml',
      },
    });

    const svgContent = response.data as string;
    const strokes: Array<{ order: number; path: string }> = [];

    // Extract stroke paths - KanjiVG format: <path id="kvg:XXXXX-sN" d="..."/>
    // The stroke number is in the path ID after "-s" (e.g., "kvg:04e00-s1" = stroke 1)
    const pathPattern = /<path[^>]*id="[^"]*-s(\d+)"[^>]*d="([^"]+)"[^>]*\/?>/g;

    let match;
    while ((match = pathPattern.exec(svgContent)) !== null) {
      const order = parseInt(match[1], 10);
      const pathData = match[2].trim();``

      if (pathData) {
        strokes.push({ order, path: pathData });
      }
    }

    // Sort by stroke order
    strokes.sort((a, b) => a.order - b.order);

    // Extract just the paths in order
    const strokePaths = strokes.map((s) => s.path);

    if (strokePaths.length > 0) {
      console.log(`  Found ${strokePaths.length} strokes for ${character}`);
      return strokePaths;
    }

    return null;
  } catch (error: any) {
    if (error.response?.status === 404) {
      console.log(`  No KanjiVG data found for ${character}`);
    } else {
      console.error(`  Error fetching data for ${character}:`, error.message);
    }
    return null;
  }
}

/**
 * Update stroke order for a single kanji
 * @param forceUpdate - If true, update even if stroke order already exists
 */
async function updateKanjiStrokeOrder(
  character: string,
  forceUpdate: boolean = false
): Promise<boolean> {
  try {
    const kanji = await prisma.kanji.findUnique({
      where: { character },
    });

    if (!kanji) {
      console.log(`Kanji ${character} not found in database`);
      return false;
    }

    // Skip if already has stroke order (unless force update)
    if (!forceUpdate && kanji.strokeOrder) {
      return true; // Silently skip, counter will handle it
    }

    // Fetch stroke order data from KanjiVG (same source as kanji-companion.com)
    const strokes = await fetchKanjiVGStrokes(character);

    if (!strokes || strokes.length === 0) {
      console.log(`No stroke order data available for ${character}`);
      return false;
    }

    // Update kanji with stroke order - store as array of SVG path strings
    await prisma.kanji.update({
      where: { id: kanji.id },
      data: {
        strokeOrder: strokes,
      },
    });

    console.log(`✓ Updated ${character} with ${strokes.length} strokes`);
    return true;
  } catch (error: any) {
    console.error(`Error updating ${character}:`, error.message);
    return false;
  }
}

/**
 * Update stroke order for all kanji in the database
 * @param forceUpdate - If true, update even kanji that already have stroke order data
 */
async function updateAllKanjiStrokeOrder(forceUpdate: boolean = false) {
  console.log('Starting stroke order update from KanjiVG...\n');
  console.log('Note: KanjiVG is the same source used by kanji-companion.com\n');

  if (forceUpdate) {
    console.log('Force update mode: Will update all kanji, including those with existing data.\n');
  }

  try {
    // Get all kanji from database
    const allKanji = await prisma.kanji.findMany({
      select: {
        character: true,
        strokeOrder: true,
      },
      orderBy: {
        character: 'asc',
      },
    });

    console.log(`Found ${allKanji.length} kanji in database\n`);

    let updated = 0;
    let skipped = 0;
    let failed = 0;

    // Process in batches to avoid rate limiting
    const batchSize = 3;
    for (let i = 0; i < allKanji.length; i += batchSize) {
      const batch = allKanji.slice(i, i + batchSize);

      await Promise.all(
        batch.map(async (kanji) => {
          if (!forceUpdate && kanji.strokeOrder) {
            skipped++;
            return;
          }

          const success = await updateKanjiStrokeOrder(kanji.character, forceUpdate);
          if (success) {
            updated++;
          } else {
            failed++;
          }
        })
      );

      // Small delay between batches to be respectful
      if (i + batchSize < allKanji.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    console.log(`\n=== Summary ===`);
    console.log(`Total kanji: ${allKanji.length}`);
    console.log(`Updated: ${updated}`);
    console.log(`Skipped (already had data): ${skipped}`);
    console.log(`Failed: ${failed}`);
  } catch (error: any) {
    console.error('Error during update:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const forceUpdate = args.includes('--force') || args.includes('-f');

// Run the update
updateAllKanjiStrokeOrder(forceUpdate);
