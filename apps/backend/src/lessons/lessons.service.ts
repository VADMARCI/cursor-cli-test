import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JLPTLevel, LessonCategory, LessonStatus, LessonTaskAttempt } from '@prisma/client';

@Injectable()
export class LessonsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { category?: LessonCategory; jlptLevel?: JLPTLevel; userId?: string }) {
    const { category, jlptLevel, userId } = params;

    const where: any = {};
    if (category) where.category = category;
    if (jlptLevel) where.jlptLevel = jlptLevel;

    const lessons = await this.prisma.lesson.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        vocabulary: {
          include: {
            vocabulary: true,
          },
        },
        ...(userId && {
          progress: {
            where: { userId },
          },
        }),
      },
    });

    return lessons.map((lesson) => ({
      ...lesson,
      vocabularyCount: lesson.vocabulary.length,
      userProgress: userId ? lesson.progress?.[0] : undefined,
    }));
  }

  async findById(id: string, userId?: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        vocabulary: {
          include: {
            vocabulary: true,
          },
          orderBy: { order: 'asc' },
        },
        tasks: {
          orderBy: { order: 'asc' },
          include: {
            vocabulary: true,
          },
        },
        ...(userId && {
          progress: {
            where: { userId },
          },
        }),
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    // Get user's task attempts if userId is provided
    let taskAttempts: LessonTaskAttempt[] = [];
    if (userId) {
      taskAttempts = await this.prisma.lessonTaskAttempt.findMany({
        where: {
          userId,
          lessonId: id,
        },
      });
    }

    return {
      ...lesson,
      userProgress: userId ? lesson.progress?.[0] : undefined,
      taskAttempts: taskAttempts.map((attempt) => ({
        taskId: attempt.taskId,
        isCorrect: attempt.isCorrect,
        userAnswer: attempt.userAnswer,
      })),
    };
  }

  async startLesson(userId: string, lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return this.prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      update: {
        status: LessonStatus.IN_PROGRESS,
      },
      create: {
        userId,
        lessonId,
        status: LessonStatus.IN_PROGRESS,
      },
    });
  }

  async completeLesson(userId: string, lessonId: string, score?: number) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        tasks: true,
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    // Check if all tasks are completed
    const taskAttempts = await this.prisma.lessonTaskAttempt.findMany({
      where: {
        userId,
        lessonId,
      },
    });

    const totalTasks = lesson.tasks.length;
    const correctTasks = taskAttempts.filter((a) => a.isCorrect).length;
    const practiceScore = totalTasks > 0 ? Math.round((correctTasks / totalTasks) * 100) : null;

    // Update streak
    await this.updateStreak(userId);

    return this.prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      update: {
        status: LessonStatus.COMPLETED,
        completedAt: new Date(),
        score,
        practiceScore,
      },
      create: {
        userId,
        lessonId,
        status: LessonStatus.COMPLETED,
        completedAt: new Date(),
        score,
        practiceScore,
      },
    });
  }

  private async updateStreak(userId: string) {
    const streak = await this.prisma.streak.findUnique({
      where: { userId },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (streak) {
      const lastActivity = new Date(streak.lastActivityDate);
      lastActivity.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor(
        (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
      );

      let newStreak = streak.currentStreak;
      if (dayDiff === 1) {
        newStreak += 1;
      } else if (dayDiff > 1) {
        newStreak = 1;
      }

      await this.prisma.streak.update({
        where: { userId },
        data: {
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, streak.longestStreak),
          lastActivityDate: new Date(),
        },
      });
    }
  }

  async getUserProgress(userId: string) {
    return this.prisma.lessonProgress.findMany({
      where: { userId },
      include: {
        lesson: true,
      },
    });
  }

  async getLessonTasks(lessonId: string, userId?: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        tasks: {
          orderBy: { order: 'asc' },
          include: {
            vocabulary: true,
          },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    // Get user's attempts if userId is provided
    let taskAttempts: LessonTaskAttempt[] = [];
    if (userId) {
      taskAttempts = await this.prisma.lessonTaskAttempt.findMany({
        where: {
          userId,
          lessonId,
        },
      });
    }

    return {
      tasks: lesson.tasks.map((task) => {
        const attempt = taskAttempts.find((a) => a.taskId === task.id);
        return {
          ...task,
          userAttempt: attempt
            ? {
                userAnswer: attempt.userAnswer,
                isCorrect: attempt.isCorrect,
              }
            : null,
        };
      }),
    };
  }

  async submitTaskAnswer(userId: string, lessonId: string, taskId: string, userAnswer: string) {
    const task = await this.prisma.lessonTask.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.lessonId !== lessonId) {
      throw new NotFoundException('Task does not belong to this lesson');
    }

    const isCorrect = task.correctAnswer.toLowerCase().trim() === userAnswer.toLowerCase().trim();

    // Save or update the attempt
    const attempt = await this.prisma.lessonTaskAttempt.upsert({
      where: {
        userId_taskId: { userId, taskId },
      },
      update: {
        userAnswer,
        isCorrect,
        completedAt: new Date(),
      },
      create: {
        userId,
        lessonId,
        taskId,
        userAnswer,
        isCorrect,
      },
    });

    // Update vocabulary progress if task is related to vocabulary
    if (task.vocabularyId && isCorrect) {
      await this.updateVocabularyProgress(userId, task.vocabularyId, true);
    } else if (task.vocabularyId && !isCorrect) {
      await this.updateVocabularyProgress(userId, task.vocabularyId, false);
    }

    return {
      ...attempt,
      correctAnswer: task.correctAnswer,
      explanation: task.explanation,
    };
  }

  private async updateVocabularyProgress(userId: string, vocabularyId: string, isCorrect: boolean) {
    const progress = await this.prisma.userProgress.findUnique({
      where: {
        userId_vocabularyId: { userId, vocabularyId },
      },
    });

    if (progress) {
      const correctCount = isCorrect ? progress.correctCount + 1 : progress.correctCount;
      const incorrectCount = !isCorrect ? progress.incorrectCount + 1 : progress.incorrectCount;
      const total = correctCount + incorrectCount;
      const mastery = Math.min(100, Math.round((correctCount / total) * 100));

      await this.prisma.userProgress.update({
        where: {
          userId_vocabularyId: { userId, vocabularyId },
        },
        data: {
          correctCount,
          incorrectCount,
          mastery,
          lastReviewedAt: new Date(),
        },
      });
    } else {
      await this.prisma.userProgress.create({
        data: {
          userId,
          vocabularyId,
          correctCount: isCorrect ? 1 : 0,
          incorrectCount: !isCorrect ? 1 : 0,
          mastery: isCorrect ? 50 : 0,
          lastReviewedAt: new Date(),
        },
      });
    }
  }

  async seedLessons() {
    const lessons = [
      {
        title: 'Introduction to Hiragana',
        description: 'Learn the basics of the Japanese hiragana alphabet',
        category: LessonCategory.ALPHABET,
        jlptLevel: JLPTLevel.N5,
        order: 1,
        duration: 30,
        content: `# Introduction to Hiragana

Hiragana (ひらがな) is one of the three writing systems in Japanese. It consists of 46 basic characters, each representing a syllable.

## Why Learn Hiragana?

- It's the foundation of Japanese writing
- Used for native Japanese words
- Essential for reading and writing

## The A-row (あ行)

| Character | Romaji | Sound |
|-----------|--------|-------|
| あ | a | ah |
| い | i | ee |
| う | u | oo |
| え | e | eh |
| お | o | oh |

## Practice Tips

1. Write each character multiple times
2. Use flashcards for memorization
3. Practice reading simple words`,
      },
      {
        title: 'Basic Greetings',
        description: 'Learn essential Japanese greetings for everyday situations',
        category: LessonCategory.VOCABULARY,
        jlptLevel: JLPTLevel.N5,
        order: 2,
        duration: 20,
        content: `# Basic Japanese Greetings

Master these essential greetings to start communicating in Japanese!

## Common Greetings

### おはようございます (Ohayou gozaimasu)
Good morning (polite)

### こんにちは (Konnichiwa)
Hello / Good afternoon

### こんばんは (Konbanwa)
Good evening

### さようなら (Sayounara)
Goodbye

### ありがとうございます (Arigatou gozaimasu)
Thank you very much (polite)

## Practice Exercise

Try using these greetings throughout your day!`,
      },
      {
        title: 'Numbers 1-10',
        description: 'Learn to count from 1 to 10 in Japanese',
        category: LessonCategory.VOCABULARY,
        jlptLevel: JLPTLevel.N5,
        order: 3,
        duration: 15,
        content: `# Japanese Numbers 1-10

Learning numbers is essential for everyday conversations!

## The Numbers

| Number | Kanji | Hiragana | Romaji |
|--------|-------|----------|--------|
| 1 | 一 | いち | ichi |
| 2 | 二 | に | ni |
| 3 | 三 | さん | san |
| 4 | 四 | よん/し | yon/shi |
| 5 | 五 | ご | go |
| 6 | 六 | ろく | roku |
| 7 | 七 | なな/しち | nana/shichi |
| 8 | 八 | はち | hachi |
| 9 | 九 | きゅう/く | kyuu/ku |
| 10 | 十 | じゅう | juu |

## Note on 4, 7, and 9

These numbers have two readings. The alternative readings (shi, shichi, ku) are sometimes avoided because they sound like words for death (死) and suffering (苦).`,
      },
      {
        title: 'Basic Particles: は and を',
        description: 'Learn the fundamental particles は (wa) and を (o) for sentence structure',
        category: LessonCategory.GRAMMAR,
        jlptLevel: JLPTLevel.N5,
        order: 4,
        duration: 25,
        content: `# Basic Particles: は and を

Particles are essential grammatical markers in Japanese that indicate the function of words in a sentence.

## The Topic Particle は (wa)

The particle は (pronounced "wa" when used as a particle) marks the topic of the sentence - what you're talking about.

### Examples:

- **私は学生です。** (Watashi wa gakusei desu.)
  - I am a student.
  - は marks "I" as the topic

- **これは本です。** (Kore wa hon desu.)
  - This is a book.
  - は marks "this" as the topic

## The Object Particle を (o)

The particle を (pronounced "o") marks the direct object of a verb - what receives the action.

### Examples:

- **本を読みます。** (Hon o yomimasu.)
  - I read a book.
  - を marks "book" as the object

- **コーヒーを飲みます。** (Koohii o nomimasu.)
  - I drink coffee.
  - を marks "coffee" as the object

## Combining は and を

You can use both particles in the same sentence:

- **私は本を読みます。** (Watashi wa hon o yomimasu.)
  - I read a book.
  - は marks the topic (I), を marks the object (book)

## Important Notes

- は is written with the hiragana character は but pronounced "wa" when used as a particle
- を is rarely used in modern Japanese except as a particle
- Particles always come after the word they modify`,
      },
    ];

    for (const lesson of lessons) {
      await this.prisma.lesson.upsert({
        where: { id: lesson.title.toLowerCase().replace(/\s+/g, '-') },
        update: lesson,
        create: {
          id: lesson.title.toLowerCase().replace(/\s+/g, '-'),
          ...lesson,
        },
      });
    }

    return { seeded: lessons.length };
  }
}
