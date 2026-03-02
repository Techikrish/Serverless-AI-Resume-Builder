import json
import boto3
import os

bedrock = boto3.client('bedrock-runtime', region_name=os.environ.get('AWS_REGION', 'us-east-1'))

def lambda_handler(event, context):
    """
    Optimize resume content for specific job
    """
    try:
        # Parse request body
        body = json.loads(event['body']) if isinstance(event.get('body'), str) else event.get('body', {})
        
        resume_text = body.get('resumeText', '')
        job_description = body.get('jobDescription', '')
        optimization_type = body.get('optimizationType', 'general')  # general, keywords, format, impact
        
        if not resume_text:
            return error_response('Resume text is required', 400)
        
        # Optimize with Bedrock
        optimized_content = optimize_resume(resume_text, job_description, optimization_type)
        
        return {
            'statusCode': 200,
            'headers': get_cors_headers(),
            'body': json.dumps({
                'success': True,
                'optimizedContent': optimized_content
            })
        }
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return error_response(str(e), 500)

def optimize_resume(resume_text, job_description, optimization_type):
    """Optimize resume based on type"""
    
    optimization_prompts = {
        'general': """Improve this resume for overall quality:
- Strengthen action verbs
- Add quantifiable achievements
- Improve clarity and conciseness
- Fix any grammatical issues
- Enhance professional tone""",
        
        'keywords': f"""Optimize this resume to match the job description:

Job Description:
{job_description}

Focus on:
- Incorporating relevant keywords naturally
- Highlighting matching skills and experience
- Adjusting terminology to match job posting
- Emphasizing relevant achievements""",
        
        'format': """Optimize this resume for ATS systems:
- Ensure clean, simple formatting
- Use standard section headers
- Remove any formatting that might confuse ATS
- Ensure consistent structure
- Use bullet points effectively""",
        
        'impact': """Rewrite this resume for maximum impact:
- Transform all bullet points to show measurable results
- Add specific metrics and numbers
- Use powerful action verbs
- Demonstrate ROI and business impact
- Show progression and growth"""
    }
    
    prompt_instruction = optimization_prompts.get(optimization_type, optimization_prompts['general'])
    
    prompt = f"""You are an expert resume writer and career coach.

{prompt_instruction}

Original Resume:
{resume_text}

Return the optimized resume content in JSON format:
{{
  "optimizedText": "Complete optimized resume text...",
  "changes": [
    {{
      "section": "Professional Summary",
      "original": "old text",
      "improved": "new text",
      "reason": "why this is better"
    }}
  ],
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "summary": "Brief summary of key improvements made"
}}

Provide specific, actionable improvements. Return ONLY valid JSON."""

    response = invoke_bedrock(prompt, max_tokens=4000)
    
    try:
        content = response.get('content', [{}])[0].get('text', '')
        start_idx = content.find('{')
        end_idx = content.rfind('}') + 1
        
        if start_idx != -1 and end_idx > start_idx:
            json_str = content[start_idx:end_idx]
            optimized = json.loads(json_str)
            return optimized
        else:
            return {
                "optimizedText": content,
                "error": "Could not parse structured response",
                "rawContent": content
            }
    except json.JSONDecodeError:
        return {
            "optimizedText": "",
            "error": "Failed to parse optimization results"
        }

def invoke_bedrock(prompt, max_tokens=4000):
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
        "temperature": 0.7,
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
