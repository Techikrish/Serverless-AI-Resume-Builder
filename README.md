# 🤖 Serverless AI Resume Builder

![AWS](https://img.shields.io/badge/AWS-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Serverless](https://img.shields.io/badge/Serverless-FD5750?style=for-the-badge&logo=serverless&logoColor=white)

A fully serverless, AI-powered resume builder that generates ATS-optimized resumes using AWS Bedrock (Claude), with real-time analysis and optimization features.

## ✨ Features

- **🤖 AI-Powered Generation**: Uses AWS Bedrock Claude to generate professional resume content
- **📊 ATS Analysis**: Real-time ATS compatibility scoring with detailed feedback
- **🎯 Smart Optimization**: Four optimization modes (General, Keywords, Format, Impact)
- **📄 PDF Export**: Download resumes as professional PDFs
- **💰 Cost-Efficient**: Serverless architecture costs ~$3-8 for full demo
- **🚀 Quick Deploy**: One-script deployment with Terraform
- **🎨 Modern UI**: Beautiful, responsive React interface with Tailwind-inspired design

## 🏗️ Architecture

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  CloudFront     │ ◄── S3 (React App)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  API Gateway    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────┐
│  Lambda         │─────►│   Bedrock    │
│  Functions      │      │   (Claude)   │
└────────┬────────┘      └──────────────┘
         │
         ▼
┌─────────────────┐
│   DynamoDB      │
└─────────────────┘
```

### AWS Services Used

- **AWS Lambda**: Serverless compute for backend logic
- **AWS Bedrock**: Claude AI for resume generation and analysis
- **API Gateway**: RESTful API endpoints
- **DynamoDB**: Optional storage for resumes
- **S3**: Static website hosting
- **CloudFront**: CDN for global distribution
- **IAM**: Security and permissions

## 💻 Tech Stack

**Backend:**
- Python 3.11
- AWS Lambda
- AWS Bedrock (Claude 3 Haiku)
- Terraform (IaC)

**Frontend:**
- React 18
- Axios
- jsPDF + html2canvas
- React Icons
- React Toastify

## 📋 Prerequisites

- AWS Account with Bedrock access
- AWS CLI configured (`aws configure`)
- Terraform >= 1.0
- Node.js >= 16
- Python >= 3.11
- Bash shell

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd serverless-ai-resume-builder
```

### 2. Configure AWS

Ensure your AWS CLI is configured:
```bash
aws configure
# Enter your Access Key ID, Secret Key, region (us-east-1), and format (json)
```

**Note:** AWS has all foundational models enabled by default. Anthropic Claude models may require submitting use case details via a form on first invocation (AWS will prompt automatically with the form to fill out).

### 3. Deploy

```bash
chmod +x deploy.sh
./deploy.sh
```

The script will:
- Package Lambda functions
- Deploy infrastructure with Terraform
- Build and deploy the React frontend
- Output your application URLs

### 4. Access Your Application

After deployment completes:
- Frontend URL: `https://xxxxx.cloudfront.net`
- API URL: `https://xxxxx.execute-api.us-east-1.amazonaws.com/dev`

Wait 2-3 minutes for CloudFront to fully deploy, then access your app!

## 🎯 Usage

### Creating a Resume

1. **Enter Information**: Fill in personal details, work experience, education, and skills
2. **Generate**: Click "Generate Resume with AI" to create professional content
3. **Preview**: Review the AI-generated resume with formatted sections
4. **Analyze**: Get ATS compatibility score and recommendations
5. **Optimize**: Use AI to improve specific aspects
6. **Download**: Export as PDF

### Optimization Types

- **General**: Overall quality improvements
- **Keywords**: Match job description keywords
- **Format**: Optimize for ATS systems
- **Impact**: Add metrics and quantifiable results

## 💰 Cost Breakdown

### During Development/Demo (~2-3 days)
- **Lambda**: $0 (Free tier: 1M requests/month)
- **API Gateway**: $0 (Free tier: 1M calls/month)
- **Bedrock (Claude Haiku)**: $2-6 (~100-200 requests)
- **DynamoDB**: $0 (Free tier: 25GB)
- **S3**: $0.10
- **CloudFront**: $0-1

**Total Demo Cost: $3-8**

### After Demo (Idle)
- S3 storage: ~$0.02/month
- DynamoDB: $0 (with auto-cleanup TTL)

**Monthly Idle Cost: ~$0.02**

### Cost Optimization Tips

1. Use Claude Haiku (cheapest model) - already configured
2. Enable DynamoDB TTL (30 days) - already configured
3. Set CloudWatch log retention to 7 days - already configured
4. Destroy resources after demo - see below

## 🗑️ Teardown

To destroy all resources and avoid any charges:

```bash
chmod +x destroy.sh
./destroy.sh
```

This will:
- Empty the S3 bucket
- Destroy all Terraform resources
- Clean up local files

##  Configuration

### Changing AWS Region

Edit `terraform/main.tf`:
```hcl
variable "aws_region" {
  default = "us-east-1"  # Change this
}
```

### Changing Bedrock Model

Edit `lambda/generate_resume.py`:
```python
model_id = "anthropic.claude-3-haiku-20240307-v1:0"  # Change this
```

Available models:
- `claude-3-haiku-20240307` (Cheapest)
- `claude-3-sonnet-20240229` (Balanced)
- `claude-3-opus-20240229` (Most capable)

## � Star This Repo!

If you found this helpful, please give it a star! It helps others discover the project.

---

**Built with ❤️ using AWS Serverless & AI**
