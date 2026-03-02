# DynamoDB Table for storing resumes (optional)
resource "aws_dynamodb_table" "resumes" {
  name           = "${var.project_name}-resumes"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "userId"
  range_key      = "resumeId"

  attribute {
    name = "userId"
    type = "S"
  }

  attribute {
    name = "resumeId"
    type = "S"
  }

  ttl {
    attribute_name = "ttl"
    enabled        = true
  }

  tags = {
    Name = "${var.project_name}-resumes"
  }
}

# Output
output "dynamodb_table_name" {
  value       = aws_dynamodb_table.resumes.name
  description = "DynamoDB table name"
}
