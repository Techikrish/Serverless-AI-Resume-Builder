#!/bin/bash

# Serverless AI Resume Builder - Deployment Script
# This script packages Lambda functions and deploys infrastructure

set -e

echo "🚀 Starting AI Resume Builder Deployment..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if Terraform is installed
if ! command -v terraform &> /dev/null; then
    echo -e "${RED}❌ Terraform is not installed. Please install it first.${NC}"
    exit 1
fi

# Step 1: Package Lambda Functions
echo -e "${BLUE}📦 Step 1: Packaging Lambda Functions...${NC}"

cd lambda

# Create layer with dependencies
echo "Creating Lambda layer with dependencies..."
mkdir -p python/lib/python3.11/site-packages
pip install boto3 -t python/lib/python3.11/site-packages/ --quiet
zip -r layer.zip python/ > /dev/null
rm -rf python/
echo -e "${GREEN}✓ Layer created${NC}"

# Package each Lambda function
for func in generate_resume analyze_ats optimize_resume; do
    echo "Packaging $func..."
    zip ${func}.zip ${func}.py > /dev/null
    echo -e "${GREEN}✓ ${func}.zip created${NC}"
done

cd ..

# Step 2: Initialize and Apply Terraform
echo -e "${BLUE}📦 Step 2: Deploying Infrastructure with Terraform...${NC}"

cd terraform

# Initialize Terraform
echo "Initializing Terraform..."
terraform init

# Plan the deployment
echo "Planning deployment..."
terraform plan -out=tfplan

# Ask for confirmation
echo ""
read -p "Do you want to proceed with the deployment? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo -e "${RED}❌ Deployment cancelled${NC}"
    exit 0
fi

# Apply the plan
echo "Applying Terraform plan..."
terraform apply tfplan

# Get outputs
echo -e "${GREEN}✓ Infrastructure deployed successfully!${NC}"
echo ""
echo -e "${BLUE}📝 Deployment Outputs:${NC}"
API_ENDPOINT=$(terraform output -raw api_endpoint)
CLOUDFRONT_URL=$(terraform output -raw cloudfront_url)
S3_BUCKET=$(terraform output -raw s3_bucket_name)

echo "API Endpoint: $API_ENDPOINT"
echo "CloudFront URL: $CLOUDFRONT_URL"
echo "S3 Bucket: $S3_BUCKET"

cd ..

# Step 3: Build and Deploy Frontend
echo -e "${BLUE}📦 Step 3: Building and Deploying Frontend...${NC}"

cd frontend

# Update API URL in environment
echo "REACT_APP_API_URL=$API_ENDPOINT" > .env

# Install dependencies
echo "Installing dependencies..."
npm install --silent

# Build
echo "Building React app..."
npm run build

# Deploy to S3
echo "Uploading to S3..."
aws s3 sync build/ s3://$S3_BUCKET --delete --quiet

echo -e "${GREEN}✓ Frontend deployed to S3${NC}"

cd ..

# Step 4: Invalidate CloudFront cache
echo -e "${BLUE}📦 Step 4: Invalidating CloudFront cache...${NC}"
DISTRIBUTION_ID=$(cd terraform && terraform output -raw cloudfront_distribution_id)
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*" > /dev/null

echo -e "${GREEN}✓ CloudFront cache invalidated${NC}"

# Final output
echo ""
echo -e "${GREEN}🎉 Deployment Complete!${NC}"
echo ""
echo -e "${BLUE}=== Application URLs ===${NC}"
echo "Frontend: $CLOUDFRONT_URL"
echo "API: $API_ENDPOINT"
echo ""
echo -e "${BLUE}=== Next Steps ===${NC}"
echo "1. Wait 2-3 minutes for CloudFront distribution to deploy"
echo "2. Access your application at: $CLOUDFRONT_URL"
echo "3. Test all features (Generate, Analyze, Optimize)"
echo ""
echo -e "${BLUE}=== Cost Estimate ===${NC}"
echo "During demo/testing: ~\$3-8"
echo "After teardown: \$0"
echo ""
echo "To destroy all resources, run: ./destroy.sh"
