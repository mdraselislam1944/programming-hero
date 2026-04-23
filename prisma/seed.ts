import { PrismaPg } from "@prisma/adapter-pg";
import {
  Difficulty,
  PrismaClient,
  Role,
  SubmissionStatus,
} from "../src/generated/prisma";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "",
  }),
});

async function main() {
  const instructorPassword = await hashPassword("Instructor123!");
  const studentPassword = await hashPassword("Student123!");

  const instructor = await prisma.user.upsert({
    where: { email: "instructor@demo.com" },
    update: {
      name: "Demo Instructor",
      password: instructorPassword,
      role: Role.INSTRUCTOR,
    },
    create: {
      name: "Demo Instructor",
      email: "instructor@demo.com",
      password: instructorPassword,
      role: Role.INSTRUCTOR,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "student@demo.com" },
    update: {
      name: "Demo Student",
      password: studentPassword,
      role: Role.STUDENT,
    },
    create: {
      name: "Demo Student",
      email: "student@demo.com",
      password: studentPassword,
      role: Role.STUDENT,
    },
  });

  const assignmentOne = await prisma.assignment.upsert({
    where: { id: "0c9737fb-74e3-4fbd-840d-9cbdd27f7b11" },
    update: {
      title: "Build task management API",
      description:
        "Create REST endpoints for task CRUD operations with input validation and error handling.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
      difficulty: Difficulty.BEGINNER,
      instructorId: instructor.id,
    },
    create: {
      id: "0c9737fb-74e3-4fbd-840d-9cbdd27f7b11",
      title: "Build task management API",
      description:
        "Create REST endpoints for task CRUD operations with input validation and error handling.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
      difficulty: Difficulty.BEGINNER,
      instructorId: instructor.id,
    },
  });

  const assignmentTwo = await prisma.assignment.upsert({
    where: { id: "5bba4f2a-a802-40dd-ad99-6caac198ce6d" },
    update: {
      title: "Optimize assignment analytics query",
      description:
        "Analyze submission data and provide an optimized query strategy for dashboard rendering.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10),
      difficulty: Difficulty.INTERMEDIATE,
      instructorId: instructor.id,
    },
    create: {
      id: "5bba4f2a-a802-40dd-ad99-6caac198ce6d",
      title: "Optimize assignment analytics query",
      description:
        "Analyze submission data and provide an optimized query strategy for dashboard rendering.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10),
      difficulty: Difficulty.INTERMEDIATE,
      instructorId: instructor.id,
    },
  });

  await prisma.submission.upsert({
    where: { id: "e057dbfe-9cf7-4a8f-94c3-ce4f5306f3d2" },
    update: {
      assignmentId: assignmentOne.id,
      studentId: student.id,
      submissionUrl: "https://github.com/demo/task-api",
      note: "Implemented CRUD and added zod validation. Unsure about pagination strategy.",
      status: SubmissionStatus.NEEDS_IMPROVEMENT,
      feedback:
        "Great structure. Please add pagination and include tests for invalid payload scenarios.",
      score: 72,
    },
    create: {
      id: "e057dbfe-9cf7-4a8f-94c3-ce4f5306f3d2",
      assignmentId: assignmentOne.id,
      studentId: student.id,
      submissionUrl: "https://github.com/demo/task-api",
      note: "Implemented CRUD and added zod validation. Unsure about pagination strategy.",
      status: SubmissionStatus.NEEDS_IMPROVEMENT,
      feedback:
        "Great structure. Please add pagination and include tests for invalid payload scenarios.",
      score: 72,
    },
  });

  await prisma.submission.upsert({
    where: { id: "f25b8f03-7478-4440-b6c2-654cb7ffeb66" },
    update: {
      assignmentId: assignmentTwo.id,
      studentId: student.id,
      submissionUrl: "https://github.com/demo/analytics-query",
      note: "Used grouped counts and indexed columns for status distribution.",
      status: SubmissionStatus.ACCEPTED,
      feedback: "Clean query shape and clear explanation. Well done.",
      score: 92,
    },
    create: {
      id: "f25b8f03-7478-4440-b6c2-654cb7ffeb66",
      assignmentId: assignmentTwo.id,
      studentId: student.id,
      submissionUrl: "https://github.com/demo/analytics-query",
      note: "Used grouped counts and indexed columns for status distribution.",
      status: SubmissionStatus.ACCEPTED,
      feedback: "Clean query shape and clear explanation. Well done.",
      score: 92,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
