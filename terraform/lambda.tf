# Lambda Layer for shared dependencies
resource "aws_lambda_layer_version" "dependencies" {
  filename            = "${path.module}/../lambda/layer.zip"
  layer_name          = "${var.project_name}-dependencies"
  compatible_runtimes = ["python3.11"]
  
  source_code_hash = fileexists("${path.module}/../lambda/layer.zip") ? filebase64sha256("${path.module}/../lambda/layer.zip") : null

  lifecycle {
    ignore_changes = [source_code_hash]
  }
}

# Lambda Function: Generate Resume Content
resource "aws_lambda_function" "generate_resume" {
  filename         = "${path.module}/../lambda/generate_resume.zip"
  function_name    = "${var.project_name}-generate-resume"
  role            = aws_iam_role.lambda_role.arn
  handler         = "generate_resume.lambda_handler"
  runtime         = "python3.11"
  timeout         = 60
  memory_size     = 512

  source_code_hash = fileexists("${path.module}/../lambda/generate_resume.zip") ? filebase64sha256("${path.module}/../lambda/generate_resume.zip") : null

  layers = [aws_lambda_layer_version.dependencies.arn]

  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.resumes.name
      AWS_REGION     = var.aws_region
    }
  }

  lifecycle {
    ignore_changes = [source_code_hash]
  }
}

# Lambda Function: Analyze ATS Score
resource "aws_lambda_function" "analyze_ats" {
  filename         = "${path.module}/../lambda/analyze_ats.zip"
  function_name    = "${var.project_name}-analyze-ats"
  role            = aws_iam_role.lambda_role.arn
  handler         = "analyze_ats.lambda_handler"
  runtime         = "python3.11"
  timeout         = 30
  memory_size     = 256

  source_code_hash = fileexists("${path.module}/../lambda/analyze_ats.zip") ? filebase64sha256("${path.module}/../lambda/analyze_ats.zip") : null

  layers = [aws_lambda_layer_version.dependencies.arn]

  environment {
    variables = {
      AWS_REGION = var.aws_region
    }
  }

  lifecycle {
    ignore_changes = [source_code_hash]
  }
}

# Lambda Function: Optimize Resume
resource "aws_lambda_function" "optimize_resume" {
  filename         = "${path.module}/../lambda/optimize_resume.zip"
  function_name    = "${var.project_name}-optimize-resume"
  role            = aws_iam_role.lambda_role.arn
  handler         = "optimize_resume.lambda_handler"
  runtime         = "python3.11"
  timeout         = 60
  memory_size     = 512

  source_code_hash = fileexists("${path.module}/../lambda/optimize_resume.zip") ? filebase64sha256("${path.module}/../lambda/optimize_resume.zip") : null

  layers = [aws_lambda_layer_version.dependencies.arn]

  environment {
    variables = {
      AWS_REGION = var.aws_region
    }
  }

  lifecycle {
    ignore_changes = [source_code_hash]
  }
}

# CloudWatch Log Groups
resource "aws_cloudwatch_log_group" "generate_resume_logs" {
  name              = "/aws/lambda/${aws_lambda_function.generate_resume.function_name}"
  retention_in_days = 7
}

resource "aws_cloudwatch_log_group" "analyze_ats_logs" {
  name              = "/aws/lambda/${aws_lambda_function.analyze_ats.function_name}"
  retention_in_days = 7
}

resource "aws_cloudwatch_log_group" "optimize_resume_logs" {
  name              = "/aws/lambda/${aws_lambda_function.optimize_resume.function_name}"
  retention_in_days = 7
}

# Outputs
output "generate_resume_arn" {
  value = aws_lambda_function.generate_resume.arn
}

output "analyze_ats_arn" {
  value = aws_lambda_function.analyze_ats.arn
}

output "optimize_resume_arn" {
  value = aws_lambda_function.optimize_resume.arn
}
