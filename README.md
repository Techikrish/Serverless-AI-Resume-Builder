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

### 2. Enable AWS Bedrock

1. Go to AWS Console → Bedrock
2. Navigate to "Model access"
3. Request access to **Claude 3 Haiku**
4. Wait for approval (~2 minutes)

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

## 📁 Project Structure

```
ai-resume-builder/
├── terraform/                 # Infrastructure as Code
│   ├── main.tf               # Main Terraform config
│   ├── lambda.tf             # Lambda functions
│   ├── api_gateway.tf        # API Gateway setup
│   ├── s3_cloudfront.tf      # Frontend hosting
│   ├── iam.tf                # IAM roles & policies
│   └── dynamodb.tf           # Database
│
├── lambda/                    # Backend functions
│   ├── generate_resume.py    # AI resume generation
│   ├── analyze_ats.py        # ATS analysis
│   └── optimize_resume.py    # Resume optimization
│
├── frontend/                  # React application
│   ├── src/
│   │   ├── App.js            # Main app component
│   │   ├── App.css           # Styling
│   │   └── components/       # React components
│   │       ├── ResumeForm.js
│   │       ├── ResumePreview.js
│   │       └── ATSAnalysis.js
│   └── package.json
│
├── deploy.sh                 # Deployment script
├── destroy.sh                # Cleanup script
└── README.md                 # This file
```

## 🔧 Configuration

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

## 🎥 Demo for Portfolio

### Recording Tips

1. **Prepare sample data** beforehand to avoid typing on camera
2. **Show the workflow**:
   - Form filling → Generate → Preview → Analyze → Download
3. **Highlight ATS score** improvements
4. **Show PDF download** functionality
5. **Mention cost efficiency** in voiceover

### Screenshot Locations

- Landing page with form
- Generated resume preview
- ATS analysis dashboard with scores
- Architecture diagram (see above)

## 🤝 Contributing

Feel free to fork and customize! Some ideas:
- Add more resume templates
- Integrate with job boards
- Add cover letter generation
- Multi-language support

## 📝 License

MIT License - Feel free to use this for your portfolio!

## 🙋 FAQ

**Q: Do I need to request Bedrock access?**  
A: Yes, go to AWS Console → Bedrock → Model access and request Claude 3 Haiku.

**Q: Can I use this for free?**  
A: AWS free tier covers most costs. You'll pay ~$2-6 for Bedrock usage during testing.

**Q: How do I update the Lambda code?**  
A: Edit the Python files, then run `./deploy.sh` again.

**Q: Can I add authentication?**  
A: Yes! Add AWS Cognito or implement API key authentication in API Gateway.

**Q: Is my data stored?**  
A: Optional. DynamoDB storage has 30-day TTL. Disable by removing `saveToDb` flag.

## 🌟 Star This Repo!

If you found this helpful, please give it a star! It helps others discover the project.

## 📧 Contact

- LinkedIn: [Your LinkedIn]
- GitHub: [Your GitHub]
- Email: [Your Email]

---

**Built with ❤️ using AWS Serverless & AI**
