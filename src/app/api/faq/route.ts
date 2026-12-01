import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const faqs = await prisma.fAQ.findMany({
      include: { category: true },
      orderBy: [{ categoryId: "asc" }, { order: "asc" }],
    });

    return NextResponse.json(faqs);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch FAQ" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    const lastFaq = await prisma.fAQ.findFirst({
      where: { categoryId: data.categoryId },
      orderBy: { order: "desc" },
      select: { order: true },
    });
    const faq = await prisma.fAQ.create({
      data: {
        categoryId: data.categoryId,
        question: data.question,
        questionEn: data.questionEn,
        answer: data.answer,
        answerEn: data.answerEn,
        order: lastFaq ? lastFaq.order + 1 : 0,
        isActive: data.isActive ?? true,
      },
    });

    return NextResponse.json({ success: true, faq });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create FAQ" }, { status: 500 });
  }
}