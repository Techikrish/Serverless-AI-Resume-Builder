#!/bin/bash

# Serverless AI Resume Builder - Destroy Script
# This script tears down all AWS resources

set -e

echo "🗑️  AI Resume Builder - Resource Cleanup"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Warning
echo -e "${RED}⚠️  WARNING: This will destroy all resources including:${NC}"
echo "  - Lambda Functions"
echo "  - API Gateway"
echo "  - DynamoDB Table"
echo "  - S3 Bucket and contents"
echo "  - CloudFront Distribution"
echo "  - IAM Roles and Policies"
echo ""
read -p "Are you sure you want to continue? Type 'DELETE' to confirm: " confirm

if [ "$confirm" != "DELETE" ]; then
    echo -e "${GREEN}✓ Cleanup cancelled${NC}"
    exit 0
fi

echo -e "${YELLOW}Starting cleanup...${NC}"

cd terraform

# Empty S3 bucket first (Terraform can't delete non-empty buckets)
echo "Emptying S3 bucket..."
S3_BUCKET=$(terraform output -raw s3_bucket_name 2>/dev/null || echo "")
if [ ! -z "$S3_BUCKET" ]; then
    aws s3 rm s3://$S3_BUCKET --recursive --quiet || true
    echo -e "${GREEN}✓ S3 bucket emptied${NC}"
fi

# Destroy infrastructure
echo "Destroying Terraform resources..."
terraform destroy -auto-approve

cd ..

# Clean up local files
echo "Cleaning up local files..."
rm -f lambda/*.zip
rm -f lambda/layer.zip
rm -rf frontend/build
rm -f frontend/.env
rm -f terraform/tfplan
rm -rf terraform/.terraform
rm -f terraform/.terraform.lock.hcl
rm -f terraform/terraform.tfstate*

echo ""
echo -e "${GREEN}🎉 Cleanup Complete!${NC}"
echo ""
echo "All AWS resources have been destroyed."
echo "Total cost for demo: Should be under \$10"
