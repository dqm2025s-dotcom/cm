'use server';

import OpenAI from 'openai';
import { prisma } from '@/lib/prisma';

// Define types for our data structure
export type VsContent = {
  topic_id?: string;
  category: string;
  title: string;
  content: {
    intro: string;
    side_A: {
      name: string;
      arguments: string[];
    };
    side_B: {
      name: string;
      arguments: string[];
    };
    closing: string;
  };
  comments: {
    user_id: string;
    type: string;
    text: string;
    likes: number;
  }[];
  vote_count: {
    side_A: number;
    side_B: number;
  };
};

export async function generateVsContent(topic: string): Promise<VsContent> {
  const apiKey = process.env.OPENAI_API_KEY;

  // Use mock data if no API key is present
  if (!apiKey) {
    console.warn("No OPENAI_API_KEY found. Returning mock data.");
    return getMockData(topic);
  }

  const openai = new OpenAI({
    apiKey: apiKey,
  });

  const systemPrompt = `
        너는 한국의 인터넷 커뮤니티(디시인사이드, 펨코 등)의 헤비 유저이자 전문 에디터야.
        인터넷에서 유행하는 논쟁 주제를 분석해서, 사람들이 댓글을 달고 싶어 미치게 만드는 "VS 밸런스 게임 게시글"을 작성해야 해.
        말투는 너무 딱딱하지 않게, 인터넷 은어(ㅋㅋ, ㄹㅇ, 킹정, 억까 등)를 적절히 섞어서 자연스럽게 작성해.

        Task 1 (본문): 양쪽의 입장을 아주 공평하지만 자극적으로 요약해.
        Task 2 (댓글): 실제 유저들이 싸우는 것처럼 리얼한 댓글을 3~5개 작성해.

        반드시 아래 JSON 형식을 준수해서 출력해. 다른 텍스트는 포함하지 마.

        Example Output Format:
        {
            "category": "category_name",
            "title": "String",
            "content": {
                "intro": "String",
                "side_A": { "name": "String", "arguments": ["String", "String", "String"] },
                "side_B": { "name": "String", "arguments": ["String", "String", "String"] },
                "closing": "String"
            },
            "comments": [
                { "user_id": "user_xx", "type": "Side_A", "text": "String", "likes": 0 },
                ...
            ],
            "vote_count": { "side_A": 0, "side_B": 0 }
        }
  `;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `주제: ${topic}\n위 주제를 바탕으로 VS 게시글 본문과 댓글을 생성해줘.` }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content generated");

    const data = JSON.parse(content) as VsContent;

    // Add missing fields if necessary
    data.topic_id = `vs_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    if (!data.vote_count) {
       data.vote_count = {
         side_A: Math.floor(Math.random() * 450) + 50,
         side_B: Math.floor(Math.random() * 450) + 50,
       };
    }

    return data;
  } catch (error) {
    console.error("Error generating content:", error);
    return getMockData(topic);
  }
}

export async function saveVsContent(data: VsContent) {
  try {
    // Save to Prisma (Postgres)
    const savedPost = await prisma.vsPost.create({
      data: {
        topicId: data.topic_id || `vs_${Date.now()}`,
        category: data.category,
        title: data.title,
        intro: data.content.intro,
        closing: data.content.closing,
        sideAName: data.content.side_A.name,
        sideAArgs: data.content.side_A.arguments,
        sideBName: data.content.side_B.name,
        sideBArgs: data.content.side_B.arguments,
        voteCountA: data.vote_count.side_A,
        voteCountB: data.vote_count.side_B,
        comments: {
          create: data.comments.map(comment => ({
            userId: comment.user_id,
            userType: comment.type,
            text: comment.text,
            likes: comment.likes,
          }))
        }
      }
    });

    console.log("Successfully saved to DB:", savedPost.id);
    return { success: true, id: savedPost.id };
  } catch (error) {
    console.error("Error saving content to DB:", error);
    return { success: false, error: 'Failed to save content to database.' };
  }
}

function getMockData(topic: string): VsContent {
  const isTech = topic.includes("갤럭시") || topic.includes("아이폰");
  return {
    topic_id: `vs_mock_${Date.now()}`,
    category: isTech ? "Tech" : "General",
    title: `[Mock] ${topic} 종결 낸다 들어와라`,
    content: {
      intro: "지긋지긋한 논쟁 오늘 끝낸다.",
      side_A: {
        name: "전자 (Left)",
        arguments: ["Mock arg A1", "Mock arg A2", "Mock arg A3"]
      },
      side_B: {
        name: "후자 (Right)",
        arguments: ["Mock arg B1", "Mock arg B2", "Mock arg B3"]
      },
      closing: "투표하고 가라."
    },
    comments: [
      {
        user_id: "user_1",
        type: "Side_A",
        text: "닥전이지 이걸 고민하냐?",
        likes: 42
      },
      {
        user_id: "user_2",
        type: "Side_B",
        text: "생각 좀 하고 살아라 후자가 맞음.",
        likes: 15
      },
      {
        "user_id": "user_3",
        "type": "Neutral",
        "text": "점심 뭐먹지",
        "likes": 5
      }
    ],
    vote_count: {
      side_A: 100,
      side_B: 80
    }
  };
}
