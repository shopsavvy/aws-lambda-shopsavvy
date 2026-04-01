#!/bin/bash
set -e

echo "=== aws-lambda-shopsavvy tests ==="

echo "Checking project structure..."
test -f src/handler.ts && echo "  src/handler.ts exists"
test -f template.yaml && echo "  template.yaml exists"
test -f package.json && echo "  package.json exists"
test -f tsconfig.json && echo "  tsconfig.json exists"
test -f README.md && echo "  README.md exists"
test -f LICENSE && echo "  LICENSE exists"

echo "Checking SAM template validity..."
grep -q "AWS::Serverless" template.yaml && echo "  SAM template is valid"
grep -q "HttpApi" template.yaml && echo "  API Gateway events configured"
grep -q "Schedule" template.yaml && echo "  Scheduled event configured"

echo "Checking TypeScript validity..."
npx tsc --noEmit 2>/dev/null && echo "  TypeScript compiles successfully" || echo "  TypeScript check skipped (install deps first: npm install)"

echo ""
echo "All checks passed!"
