import os
import json
import random
import time
from typing import List, Dict, Optional

# Try importing OpenAI, but allow script to run even if not installed (for structure verification)
try:
    from openai import OpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False

class VSContentGenerator:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.environ.get("OPENAI_API_KEY")
        self.client = None

        if self.api_key and OPENAI_AVAILABLE:
            self.client = OpenAI(api_key=self.api_key)
        else:
            print("Warning: OpenAI API key not found or openai package not installed. Using Mock Mode.")

    def search_topic_info(self, topic: str) -> str:
        """
        Step 1: Topic Input & Search
        Simulates fetching context from Google/SerpApi.
        Returns a string of context.
        """
        # Placeholder for SerpApi logic
        # if self.serp_api_key:
        #     return fetch_from_serp(topic)

        # Default/Mock behavior: return basic context to simulate "Input Text"
        return f"Context for {topic}: detailed arguments for both sides found on internet."

    def generate_content_prompt(self, topic: str, context: str) -> str:
        return f"""
        주제: {topic}
        참고 자료: {context}

        위 주제를 바탕으로 VS 게시글 본문과 댓글을 생성해줘.

        [필수 요구사항]
        1. Output format: JSON
        2. Tone: Korean Internet Community Slang (DC Inside, FM Korea style).
        3. Structure:
           - title: Provocative title.
           - content:
             - intro: Brief intro.
             - side_A: Name and 3 argument points (bold/strong).
             - side_B: Name and 3 argument points.
             - closing: Closing question.
           - comments: List of 3-5 comments with users:
             - Side_A (aggressive)
             - Side_B (logical)
             - Neutral (funny/unrelated)
             - Skeptic (viral suspicion)
        """

    def get_mock_response(self, topic: str) -> Dict:
        """
        Fallback method to generate data without LLM for testing/demo purposes.
        """
        is_tech = "갤럭시" in topic or "아이폰" in topic

        return {
            "topic_id": f"vs_{int(time.time())}_{random.randint(10,99)}",
            "category": "Tech" if is_tech else "General",
            "title": f"[Mock] {topic} 종결 낸다 들어와라",
            "content": {
                "intro": "지긋지긋한 논쟁 오늘 끝낸다.",
                "side_A": {
                    "name": "전자 (Left)",
                    "arguments": ["Mock arg A1", "Mock arg A2", "Mock arg A3"]
                },
                "side_B": {
                    "name": "후자 (Right)",
                    "arguments": ["Mock arg B1", "Mock arg B2", "Mock arg B3"]
                },
                "closing": "투표하고 가라."
            },
            "comments": [
                {"user_id": "user_1", "type": "Side_A", "text": "닥전이지 이걸 고민하냐?", "likes": random.randint(0, 50)},
                {"user_id": "user_2", "type": "Side_B", "text": "생각 좀 하고 살아라 후자가 맞음.", "likes": random.randint(0, 50)},
                {"user_id": "user_3", "type": "Neutral", "text": "점심 뭐먹지", "likes": random.randint(0, 50)}
            ],
            "vote_count": {
                "side_A": random.randint(10, 200),
                "side_B": random.randint(10, 200)
            }
        }

    def generate_with_llm(self, topic: str, context: str) -> Dict:
        """
        Step 2 & 3: Content & Comment Generation using LLM
        Step 4: JSON Output (parsed from LLM response)
        """
        if not self.client:
            return self.get_mock_response(topic)

        system_prompt = """
        너는 한국의 인터넷 커뮤니티(디시인사이드, 펨코 등)의 헤비 유저이자 전문 에디터야.
        인터넷에서 유행하는 논쟁 주제를 분석해서, 사람들이 댓글을 달고 싶어 미치게 만드는 "VS 밸런스 게임 게시글"을 작성해야 해.
        말투는 너무 딱딱하지 않게, 인터넷 은어(ㅋㅋ, ㄹㅇ, 킹정, 억까 등)를 적절히 섞어서 자연스럽게 작성해.

        Task 1 (본문): 양쪽의 입장을 아주 공평하지만 자극적으로 요약해.
        Task 2 (댓글): 실제 유저들이 싸우는 것처럼 리얼한 댓글을 3~5개 작성해.

        반드시 아래 JSON 형식을 준수해서 출력해. 다른 텍스트는 포함하지 마.

        Example Output Format:
        {
            "topic_id": "auto_generated",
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
        """

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o",  # or gpt-3.5-turbo
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": self.generate_content_prompt(topic, context)}
                ],
                response_format={"type": "json_object"},
                temperature=0.8
            )
            content = response.choices[0].message.content
            data = json.loads(content)

            # Post-processing to add random stats if LLM didn't (or to overwrite/randomize)
            data["topic_id"] = f"vs_{int(time.time())}_{random.randint(100,999)}"
            data["vote_count"] = {
                "side_A": random.randint(50, 500),
                "side_B": random.randint(50, 500)
            }
            # Add random likes to comments
            for c in data.get("comments", []):
                if "likes" not in c or c["likes"] == 0:
                    c["likes"] = random.randint(0, 100)

            return data

        except Exception as e:
            print(f"Error calling LLM: {e}")
            print("Falling back to Mock Data.")
            return self.get_mock_response(topic)

    def process_topics(self, topics: List[str]) -> List[Dict]:
        results = []
        for topic in topics:
            print(f"Processing topic: {topic}...")
            context = self.search_topic_info(topic)
            data = self.generate_with_llm(topic, context)
            results.append(data)
        return results

def main():
    # Input Topics
    topics = [
        "갤럭시 vs 아이폰",
        "부먹 vs 찍먹",
        "재택근무 vs 사무실출근"
    ]

    # Initialize Generator
    # Expects OPENAI_API_KEY in env, or will default to Mock Mode
    generator = VSContentGenerator()

    # Generate Data
    generated_data = generator.process_topics(topics)

    # Save to JSON
    output_file = "vs_content_data.json"
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(generated_data, f, ensure_ascii=False, indent=2)

    print(f"Successfully generated data for {len(topics)} topics.")
    print(f"Saved to {output_file}")

if __name__ == "__main__":
    main()
