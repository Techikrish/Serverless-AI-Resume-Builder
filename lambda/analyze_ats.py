import json
import boto3
import os
import re

bedrock = boto3.client('bedrock-runtime', region_name=os.environ.get('AWS_REGION', 'us-east-1'))

def lambda_handler(event, context):
    """
    Analyze resume for ATS compatibility
    """
    try:
        # Parse request body
        body = json.loads(event['body']) if isinstance(event.get('body'), str) else event.get('body', {})
        
        resume_text = body.get('resumeText', '')
        job_description = body.get('jobDescription', '')
        
        if not resume_text:
            return error_response('Resume text is required', 400)
        
        # Analyze with Bedrock
        analysis = analyze_ats_score(resume_text, job_description)
        
        return {
            'statusCode': 200,
            'headers': get_cors_headers(),
            'body': json.dumps({
                'success': True,
                'analysis': analysis
            })
        }
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return error_response(str(e), 500)

def analyze_ats_score(resume_text, job_description):
    """Analyze resume for ATS compatibility"""
    
    prompt = f"""You are an ATS (Applicant Tracking System) expert. Analyze this resume for ATS compatibility.

Resume:
{resume_text}

{f"Job Description: {job_description}" if job_description else ""}

Provide a detailed analysis in JSON format with:
1. Overall ATS Score (0-100)
2. Keyword Match Score (0-100)
3. Formatting Score (0-100)
4. Content Quality Score (0-100)
5. Missing Keywords (if job description provided)
6. Strengths (list of 3-5 points)
7. Improvements (list of 3-5 specific recommendations)
8. Red Flags (any ATS issues like images, tables, special characters)

Return ONLY valid JSON in this format:
{{
  "overallScore": 85,
  "scores": {{
    "keywords": 80,
    "formatting": 90,
    "content": 85
  }},
  "missingKeywords": ["keyword1", "keyword2"],
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": ["improvement1", "improvement2", "improvement3"],
  "redFlags": ["flag1", "flag2"],
  "summary": "Brief summary of the analysis"
}}"""

    response = invoke_bedrock(prompt, max_tokens=2000)
    
    try:
        content = response.get('content', [{}])[0].get('text', '')
        start_idx = content.find('{')
        end_idx = content.rfind('}') + 1
        
        if start_idx != -1 and end_idx > start_idx:
            json_str = content[start_idx:end_idx]
            analysis = json.loads(json_str)
            return analysis
        else:
            return {
                "overallScore": 0,
                "error": "Could not parse analysis",
                "rawContent": content
            }
    except json.JSONDecodeError:
        return {
            "overallScore": 0,
            "error": "Failed to parse analysis"
        }

def invoke_bedrock(prompt, max_tokens=2000):
    """Invoke Bedrock Claude model"""
    
    model_id = "anthropic.claude-3-haiku-20240307-v1:0"
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": max_tokens,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.5,
        "top_p": 0.9
    }
    
    response = bedrock.invoke_model(
        modelId=model_id,
        body=json.dumps(request_body)
    )
    
    response_body = json.loads(response['body'].read())
    return response_body

def get_cors_headers():
    """Return CORS headers"""
    return {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
    }

def error_response(message, status_code):
    """Return error response"""
    return {
        'statusCode': status_code,
        'headers': get_cors_headers(),
        'body': json.dumps({
            'success': False,
            'error': message
        })
    }
