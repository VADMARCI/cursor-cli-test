import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProgressService } from '../progress/progress.service';
import { JLPTLevel, QuestionType, QuizCategory } from '@prisma/client';

@Injectable()
export class QuizService {
  constructor(
    private prisma: PrismaService,
    private progressService: ProgressService
  ) {}

  async findAll(params: { jlptLevel?: JLPTLevel; category?: QuizCategory }) {
    const { jlptLevel, category } = params;
    const where: any = {};
    if (jlptLevel) where.jlptLevel = jlptLevel;
    if (category) where.category = category;

    return this.prisma.quiz.findMany({
      where,
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });
  }

  async findById(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return quiz;
  }

  async submitQuiz(
    userId: string,
    quizId: string,
    answers: Record<string, string>,
    timeTaken?: number
  ) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: true,
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    let score = 0;
    const results: Array<{
      questionId: string;
      correct: boolean;
      userAnswer: string;
      correctAnswer: string;
    }> = [];

    for (const question of quiz.questions) {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.correctAnswer;

      if (isCorrect) score++;

      results.push({
        questionId: question.id,
        correct: isCorrect,
        userAnswer,
        correctAnswer: question.correctAnswer,
      });

      // Update vocabulary progress if question is linked to vocabulary
      if (question.vocabularyId) {
        await this.progressService.updateVocabularyProgress(
          userId,
          question.vocabularyId,
          isCorrect
        );
      }
    }

    // Save attempt
    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        quizId,
        score,
        totalQuestions: quiz.questions.length,
        timeTaken,
        answers: results,
      },
    });

    return {
      attempt,
      score,
      totalQuestions: quiz.questions.length,
      percentage: Math.round((score / quiz.questions.length) * 100),
      results,
    };
  }

  async getUserAttempts(userId: string, quizId?: string) {
    const where: any = { userId };
    if (quizId) where.quizId = quizId;

    return this.prisma.quizAttempt.findMany({
      where,
      include: {
        quiz: true,
      },
      orderBy: { completedAt: 'desc' },
    });
  }

  async generatePracticeQuiz(userId: string, count: number = 10) {
    // Get vocabulary that needs review or is being learned
    const { reviewItems, newItems } = await this.progressService.getReviewQueue(userId, count);

    const allItems = [...reviewItems.map((r) => r.vocabulary), ...newItems].slice(0, count);

    if (allItems.length === 0) {
      // Get random vocabulary if no progress yet
      const randomVocab = await this.prisma.vocabulary.findMany({
        take: count,
        orderBy: { createdAt: 'desc' },
      });
      allItems.push(...randomVocab);
    }

    // Generate questions
    const questions = await Promise.all(
      allItems.map(async (vocab, index) => {
        const questionTypes = [QuestionType.MULTIPLE_CHOICE, QuestionType.TYPING];
        const type = questionTypes[Math.floor(Math.random() * questionTypes.length)];

        if (type === QuestionType.MULTIPLE_CHOICE) {
          // Get wrong options
          const wrongOptions = await this.prisma.vocabulary.findMany({
            where: {
              id: { not: vocab.id },
              category: vocab.category,
            },
            take: 3,
          });

          const options = [vocab.english, ...wrongOptions.map((w) => w.english)].sort(
            () => Math.random() - 0.5
          );

          return {
            id: `practice-${index}`,
            vocabularyId: vocab.id,
            questionType: type,
            question: `What does "${vocab.japanese}" (${vocab.hiragana}) mean?`,
            options,
            correctAnswer: vocab.english,
            order: index,
          };
        }

        return {
          id: `practice-${index}`,
          vocabularyId: vocab.id,
          questionType: type,
          question: `Type the romaji for: ${vocab.japanese}`,
          options: [],
          correctAnswer: vocab.romaji,
          order: index,
        };
      })
    );

    return {
      id: 'practice',
      title: 'Practice Quiz',
      description: "Review vocabulary you're currently learning",
      questions,
    };
  }

  async seedQuizzes() {
    const quizzes = [
      {
        id: 'hiragana-basics',
        title: 'Hiragana Basics',
        description: 'Test your knowledge of basic hiragana characters',
        jlptLevel: JLPTLevel.N5,
        category: QuizCategory.VOCABULARY,
        timeLimit: 300,
      },
      {
        id: 'basic-vocabulary',
        title: 'Basic Vocabulary',
        description: 'Common Japanese words for beginners',
        jlptLevel: JLPTLevel.N5,
        category: QuizCategory.VOCABULARY,
        timeLimit: 600,
      },
    ];

    for (const quiz of quizzes) {
      await this.prisma.quiz.upsert({
        where: { id: quiz.id },
        update: quiz,
        create: quiz,
      });
    }

    // Add questions for hiragana quiz
    const hiraganaQuestions = [
      { question: 'What is the romaji for あ?', correctAnswer: 'a', options: ['a', 'i', 'u', 'e'] },
      {
        question: 'What is the romaji for き?',
        correctAnswer: 'ki',
        options: ['ka', 'ki', 'ku', 'ke'],
      },
      {
        question: 'What is the romaji for す?',
        correctAnswer: 'su',
        options: ['sa', 'shi', 'su', 'se'],
      },
      {
        question: 'What is the romaji for ね?',
        correctAnswer: 'ne',
        options: ['na', 'ni', 'nu', 'ne'],
      },
      {
        question: 'What is the romaji for も?',
        correctAnswer: 'mo',
        options: ['ma', 'mi', 'mu', 'mo'],
      },
    ];

    for (let i = 0; i < hiraganaQuestions.length; i++) {
      const q = hiraganaQuestions[i];
      await this.prisma.quizQuestion.upsert({
        where: { id: `hiragana-q${i + 1}` },
        update: {
          ...q,
          quizId: 'hiragana-basics',
          questionType: QuestionType.MULTIPLE_CHOICE,
          order: i,
        },
        create: {
          id: `hiragana-q${i + 1}`,
          ...q,
          quizId: 'hiragana-basics',
          questionType: QuestionType.MULTIPLE_CHOICE,
          order: i,
        },
      });
    }

    return { seeded: quizzes.length };
  }
}
