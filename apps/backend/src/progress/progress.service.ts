import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  async getUserVocabularyProgress(userId: string) {
    return this.prisma.userProgress.findMany({
      where: { userId },
      include: {
        vocabulary: true,
      },
      orderBy: { mastery: 'desc' },
    });
  }

  async updateVocabularyProgress(userId: string, vocabularyId: string, isCorrect: boolean) {
    const existing = await this.prisma.userProgress.findUnique({
      where: {
        userId_vocabularyId: { userId, vocabularyId },
      },
    });

    // Calculate new mastery using spaced repetition algorithm
    let newMastery = existing?.mastery || 0;
    let correctCount = existing?.correctCount || 0;
    let incorrectCount = existing?.incorrectCount || 0;

    if (isCorrect) {
      correctCount++;
      newMastery = Math.min(100, newMastery + this.calculateMasteryGain(newMastery));
    } else {
      incorrectCount++;
      newMastery = Math.max(0, newMastery - this.calculateMasteryLoss(newMastery));
    }

    // Calculate next review time based on mastery
    const nextReviewAt = this.calculateNextReview(newMastery);

    // Update streak
    await this.updateStreak(userId);

    return this.prisma.userProgress.upsert({
      where: {
        userId_vocabularyId: { userId, vocabularyId },
      },
      update: {
        mastery: newMastery,
        correctCount,
        incorrectCount,
        lastReviewedAt: new Date(),
        nextReviewAt,
      },
      create: {
        userId,
        vocabularyId,
        mastery: newMastery,
        correctCount,
        incorrectCount,
        lastReviewedAt: new Date(),
        nextReviewAt,
      },
    });
  }

  private calculateMasteryGain(currentMastery: number): number {
    // Lower mastery = bigger gains (beginner boost)
    if (currentMastery < 30) return 15;
    if (currentMastery < 60) return 10;
    if (currentMastery < 80) return 5;
    return 3;
  }

  private calculateMasteryLoss(currentMastery: number): number {
    // Higher mastery = smaller losses (retention protection)
    if (currentMastery > 80) return 5;
    if (currentMastery > 50) return 10;
    return 15;
  }

  private calculateNextReview(mastery: number): Date {
    // Spaced repetition: higher mastery = longer intervals
    let hoursUntilReview: number;
    if (mastery < 30) hoursUntilReview = 4;
    else if (mastery < 50) hoursUntilReview = 12;
    else if (mastery < 70) hoursUntilReview = 24;
    else if (mastery < 90) hoursUntilReview = 72;
    else hoursUntilReview = 168; // 1 week

    const nextReview = new Date();
    nextReview.setHours(nextReview.getHours() + hoursUntilReview);
    return nextReview;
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

      if (dayDiff >= 1) {
        const newStreak = dayDiff === 1 ? streak.currentStreak + 1 : 1;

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
  }

  async getReviewQueue(userId: string, limit: number = 20) {
    // Get items due for review
    const dueItems = await this.prisma.userProgress.findMany({
      where: {
        userId,
        nextReviewAt: { lte: new Date() },
      },
      include: {
        vocabulary: true,
      },
      orderBy: { nextReviewAt: 'asc' },
      take: limit,
    });

    // If not enough due items, get new items to learn
    if (dueItems.length < limit) {
      const learnedVocabIds = await this.prisma.userProgress.findMany({
        where: { userId },
        select: { vocabularyId: true },
      });

      const newItems = await this.prisma.vocabulary.findMany({
        where: {
          id: { notIn: learnedVocabIds.map((p) => p.vocabularyId) },
        },
        take: limit - dueItems.length,
      });

      return {
        reviewItems: dueItems,
        newItems,
        totalDue: dueItems.length,
        totalNew: newItems.length,
      };
    }

    return {
      reviewItems: dueItems,
      newItems: [],
      totalDue: dueItems.length,
      totalNew: 0,
    };
  }

  async getProgressStats(userId: string) {
    const stats = await this.prisma.userProgress.aggregate({
      where: { userId },
      _count: true,
      _avg: { mastery: true },
      _sum: { correctCount: true, incorrectCount: true },
    });

    // masteryDistribution reserved for future detailed analytics
    // const masteryDistribution = await this.prisma.userProgress.groupBy({
    //   by: ['mastery'],
    //   where: { userId },
    //   _count: true,
    // });

    const masteredCount = await this.prisma.userProgress.count({
      where: { userId, mastery: { gte: 80 } },
    });

    const learningCount = await this.prisma.userProgress.count({
      where: { userId, mastery: { gte: 30, lt: 80 } },
    });

    const beginnerCount = await this.prisma.userProgress.count({
      where: { userId, mastery: { lt: 30 } },
    });

    return {
      totalLearned: stats._count,
      averageMastery: Math.round(stats._avg.mastery || 0),
      totalCorrect: stats._sum.correctCount || 0,
      totalIncorrect: stats._sum.incorrectCount || 0,
      accuracy: stats._sum.correctCount
        ? Math.round(
            (stats._sum.correctCount /
              (stats._sum.correctCount + (stats._sum.incorrectCount || 0))) *
              100
          )
        : 0,
      mastered: masteredCount,
      learning: learningCount,
      beginner: beginnerCount,
    };
  }
}
