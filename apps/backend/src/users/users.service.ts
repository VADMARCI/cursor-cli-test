import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    email: string;
    username: string;
    passwordHash: string;
    displayName?: string;
  }) {
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash: data.passwordHash,
        displayName: data.displayName,
      },
    });

    // Initialize streak for new user
    await this.prisma.streak.create({
      data: {
        userId: user.id,
        lastActivityDate: new Date(),
      },
    });

    return user;
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        streaks: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findByUsername(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
    });
  }

  async updateProfile(userId: string, data: { displayName?: string; avatarUrl?: string }) {
    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async getUserStats(userId: string) {
    const [vocabularyProgress, lessonProgress, quizAttempts, streak] = await Promise.all([
      this.prisma.userProgress.aggregate({
        where: { userId },
        _count: true,
        _avg: { mastery: true },
      }),
      this.prisma.lessonProgress.count({
        where: { userId, status: 'COMPLETED' },
      }),
      this.prisma.quizAttempt.aggregate({
        where: { userId },
        _count: true,
        _avg: { score: true },
      }),
      this.prisma.streak.findUnique({
        where: { userId },
      }),
    ]);

    return {
      vocabularyLearned: vocabularyProgress._count,
      averageMastery: Math.round(vocabularyProgress._avg.mastery || 0),
      lessonsCompleted: lessonProgress,
      quizzesTaken: quizAttempts._count,
      averageQuizScore: Math.round(quizAttempts._avg.score || 0),
      currentStreak: streak?.currentStreak || 0,
      longestStreak: streak?.longestStreak || 0,
    };
  }
}
