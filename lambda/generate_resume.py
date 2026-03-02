import json
import boto3
import os
from datetime import datetime

bedrock = boto3.client('bedrock-runtime', region_name=os.environ.get('AWS_REGION', 'us-east-1'))
dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('AWS_REGION', 'us-east-1'))

def lambda_handler(event, context):
    """
    Generate resume content using AWS Bedrock
    """
    try:
        # Parse request body
        body = json.loads(event['body']) if isinstance(event.get('body'), str) else event.get('body', {})
        
        # Extract user data
        personal_info = body.get('personalInfo', {})
        job_title = body.get('jobTitle', 'Software Developer')
        experience_level = body.get('experienceLevel', 'mid')
        skills = body.get('skills', [])
        experience = body.get('experience', [])
        education = body.get('education', [])
        
        # Build prompt for Bedrock
        prompt = build_resume_prompt(personal_info, job_title, experience_level, skills, experience, education)
        
        # Call Bedrock
        response = invoke_bedrock(prompt)
        
        # Parse response
        resume_content = parse_bedrock_response(response)
        
        # Optionally save to DynamoDB
        if body.get('saveToDb'):
            save_to_dynamodb(personal_info.get('email'), resume_content)
        
        return {
            'statusCode': 200,
            'headers': get_cors_headers(),
            'body': json.dumps({
                'success': True,
                'resumeContent': resume_content,
                'message': 'Resume generated successfully'
            })
        }
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return {
            'statusCode': 500,
            'headers': get_cors_headers(),
            'body': json.dumps({
                'success': False,
                'error': str(e)
            })
        }

def build_resume_prompt(personal_info, job_title, experience_level, skills, experience, education):
    """Build prompt for Bedrock"""
    
    skills_str = ", ".join(skills) if skills else "Not provided"
    
    experience_str = ""
    for exp in experience:
        experience_str += f"\n- {exp.get('title')} at {exp.get('company')} ({exp.get('duration')})"
        if exp.get('description'):
            experience_str += f"\n  {exp.get('description')}"
    
    education_str = ""
    for edu in education:
        education_str += f"\n- {edu.get('degree')} in {edu.get('field')} from {edu.get('institution')} ({edu.get('year')})"
    
    prompt = f"""You are an expert resume writer. Generate professional resume content for a {job_title} position.

Personal Information:
- Name: {personal_info.get('name', 'Not provided')}
- Email: {personal_info.get('email', 'Not provided')}
- Phone: {personal_info.get('phone', 'Not provided')}
- Location: {personal_info.get('location', 'Not provided')}

Experience Level: {experience_level}

Skills: {skills_str}

Previous Experience:{experience_str if experience_str else " Not provided"}

Education:{education_str if education_str else " Not provided"}

Please generate the following sections in JSON format:
1. Professional Summary (3-4 sentences)
2. Key Skills (8-12 bullet points)
3. Work Experience (expand on provided experience with strong action verbs and quantifiable achievements)
4. Education (format nicely)
5. Additional sections if relevant (Certifications, Projects, etc.)

Return ONLY valid JSON in this exact format:
{{
  "professionalSummary": "...",
  "skills": ["skill1", "skill2", ...],
  "workExperience": [
    {{
      "title": "...",
      "company": "...",
      "duration": "...",
      "responsibilities": ["...", "...", "..."]
    }}
  ],
  "education": [
    {{
      "degree": "...",
      "field": "...",
      "institution": "...",
      "year": "...",
      "gpa": "..."
    }}
  ],
  "additionalSections": {{
    "certifications": ["...", "..."],
    "projects": ["...", "..."]
  }}
}}

Make it ATS-friendly, use strong action verbs, and include quantifiable achievements where possible."""

    return prompt

def invoke_bedrock(prompt):
    """Invoke Bedrock Claude model"""
    
    # Using Claude 3 Haiku for cost efficiency
    model_id = "anthropic.claude-3-haiku-20240307-v1:0"
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 4000,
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

def parse_bedrock_response(response):
    """Parse Bedrock response and extract resume content"""
    
    content = response.get('content', [{}])[0].get('text', '')
    
    # Extract JSON from response
    try:
        # Try to find JSON in the response
        start_idx = content.find('{')
        end_idx = content.rfind('}') + 1
        
        if start_idx != -1 and end_idx > start_idx:
            json_str = content[start_idx:end_idx]
            resume_data = json.loads(json_str)
            return resume_data
        else:
            # Fallback: return raw content
            return {
                "rawContent": content,
                "message": "Could not parse structured JSON"
            }
    except json.JSONDecodeError as e:
        print(f"JSON decode error: {str(e)}")
        return {
            "rawContent": content,
            "error": "Failed to parse JSON"
        }

def save_to_dynamodb(user_email, resume_content):
    """Save resume to DynamoDB"""
    
    table_name = os.environ.get('DYNAMODB_TABLE')
    if not table_name:
        return
    
    table = dynamodb.Table(table_name)
    
    timestamp = int(datetime.utcnow().timestamp())
    
    item = {
        'userId': user_email,
        'resumeId': f"resume-{timestamp}",
        'content': resume_content,
        'createdAt': timestamp,
        'ttl': timestamp + (30 * 24 * 60 * 60)  # 30 days TTL
    }
    
    table.put_item(Item=item)

def get_cors_headers():
    """Return CORS headers"""
    return {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
    }
