import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY", os.getenv("OPENAI_API_KEY")),
    base_url="https://api.groq.com/openai/v1"
)

def analyze_metrics(metrics, errors):

    prompt = f"""
    You are an expert frontend performance engineer.

    Analyze these frontend metrics:

    Metrics:
    {metrics}

    Errors:
    {errors}

    Give:
    1. Root Cause
    2. Severity
    3. Recommended Fix
    4. Confidence Score

    Keep response concise and professional.
    """

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        temperature=0.2,
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response.choices[0].message.content


def analyze_deployment(version, before, after, comparison):

    prompt = f"""
    You are an expert Site Reliability Engineer and AI DevOps Copilot.

    A new deployment just went live. Analyze the performance regression:

    Deployment Version: {version}

    Before Deployment:
    - LCP: {before.get('LCP')}s
    - CLS: {before.get('CLS')}
    - INP: {before.get('INP')}ms
    - JS Errors: {before.get('errors')}

    After Deployment:
    - LCP: {after.get('LCP')}s
    - CLS: {after.get('CLS')}
    - INP: {after.get('INP')}ms
    - JS Errors: {after.get('errors')}

    Metric Deltas:
    {comparison}

    Provide a concise professional deployment analysis covering:
    1. Root Cause Analysis
    2. Primary regression signals
    3. Recommended Actions (bullet points)
    4. Confidence Score (e.g. 93%)

    Format as plain text, no markdown headers, be direct and professional.
    """

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        temperature=0.2,
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response.choices[0].message.content
