import json
import random
from typing import List, Dict, Any
from config import get_settings

settings = get_settings()

# Mock data for when no API key is configured
MOCK_JOBS = [
    {
        "company": "Google",
        "role": "Software Engineering Intern",
        "location": "Mountain View, CA / Remote",
        "url": "https://careers.google.com/jobs/results/",
        "why_match": "Strong match for your Python and React skills. Google's intern program is highly regarded and aligns with your experience level.",
        "match_score": 92,
    },
    {
        "company": "Microsoft",
        "role": "SWE New Grad",
        "location": "Redmond, WA / Remote",
        "url": "https://careers.microsoft.com/",
        "why_match": "Your full-stack experience with Angular and Python aligns well with Microsoft's tech stack. Great for new grads.",
        "match_score": 88,
    },
    {
        "company": "Stripe",
        "role": "Frontend Engineer, New Grad",
        "location": "San Francisco, CA",
        "url": "https://stripe.com/jobs",
        "why_match": "Your frontend skills and attention to detail make you a great fit for Stripe's engineering culture.",
        "match_score": 85,
    },
    {
        "company": "Notion",
        "role": "Software Engineer Intern",
        "location": "San Francisco, CA / Remote",
        "url": "https://notion.so/careers",
        "why_match": "Notion values full-stack engineers who can ship end-to-end features. Your project portfolio demonstrates this capability.",
        "match_score": 83,
    },
    {
        "company": "Figma",
        "role": "Software Engineer, New Grad",
        "location": "San Francisco, CA",
        "url": "https://figma.com/careers",
        "why_match": "Your experience with interactive UIs and drag-and-drop interfaces aligns perfectly with Figma's product focus.",
        "match_score": 81,
    },
    {
        "company": "Vercel",
        "role": "Software Engineer",
        "location": "Remote",
        "url": "https://vercel.com/careers",
        "why_match": "Your Angular and web development experience pairs well with Vercel's frontend infrastructure mission.",
        "match_score": 79,
    },
    {
        "company": "Databricks",
        "role": "Software Engineering Intern",
        "location": "San Francisco, CA",
        "url": "https://databricks.com/careers",
        "why_match": "Your Python backend skills and interest in data-driven applications align with Databricks' platform.",
        "match_score": 77,
    },
    {
        "company": "Atlassian",
        "role": "Graduate Software Engineer",
        "location": "Sydney, AU / Remote",
        "url": "https://atlassian.com/careers",
        "why_match": "Atlassian's graduate program focuses on full-stack development which matches your combined frontend and backend experience.",
        "match_score": 75,
    },
]


async def search_jobs_with_claude(profile_data: dict) -> List[Dict[str, Any]]:
    """
    Search for jobs using Claude API with web_search tool.
    Falls back to mock data if no API key is configured.
    """
    if not settings.ANTHROPIC_API_KEY:
        # Return mock data — shuffle and pick 6-8 results for variety
        shuffled = MOCK_JOBS.copy()
        random.shuffle(shuffled)
        return shuffled[:random.randint(6, 8)]

    # Real Claude API call with web_search
    try:
        from anthropic import Anthropic

        client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)

        prompt = f"""
You are a job search assistant. Based on this candidate profile:

Skills: {profile_data.get('skills', [])}
Preferred Roles: {profile_data.get('preferred_roles', [])}
Experience Level: {profile_data.get('experience_level', 'entry')}
Preferred Locations: {profile_data.get('locations', [])}
Minimum Salary: {profile_data.get('min_salary', 'Not specified')}
Resume Summary: {profile_data.get('resume_summary', 'Not provided')}

Search the web RIGHT NOW for currently open job listings
that are a strong match. Focus on internships and new grad roles.

Return ONLY a JSON array like this:
[
  {{
    "company": "...",
    "role": "...",
    "location": "...",
    "url": "...",
    "why_match": "2-3 sentence explanation of fit",
    "match_score": 85
  }}
]

Find at least 8 real, currently open listings.
"""

        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4096,
            tools=[{"type": "web_search_20250305"}],
            messages=[{"role": "user", "content": prompt}],
        )

        # Extract text from response
        result_text = ""
        for block in response.content:
            if hasattr(block, "text"):
                result_text += block.text

        # Parse JSON from response
        # Find JSON array in the response
        start = result_text.find("[")
        end = result_text.rfind("]") + 1
        if start != -1 and end > start:
            jobs = json.loads(result_text[start:end])
            return jobs

        return MOCK_JOBS[:6]

    except Exception as e:
        print(f"Claude API error: {e}")
        return MOCK_JOBS[:6]
