#!/bin/bash

TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWszNXF1anUwMDAwdXZxdWx5MzZ2a2tqIiwiZW1haWwiOiJ0dXNoYXJhZ3Jhd2FsMDUyNDFAZ21haWwuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3Njc5MTAzODIsImV4cCI6MTc2NzkxMzk4Mn0.yxSm_6b0EFFPFQ_bqd4TdvPIbmSe7Mg71mrR2C6a4BQ"

echo "=== TEST 1: Latest News ==="
curl -s -N http://localhost:3000/api/chat/send \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"message": "What are the latest news headlines in India today?"}' \
  --max-time 90 2>&1 | grep -o '"content":"[^"]*"' | sed 's/"content":"//g' | sed 's/"//g' | tr -d '\n'

echo -e "\n\n=== TEST 2: Current Event ==="
curl -s -N http://localhost:3000/api/chat/send \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"message": "Who won the latest India vs Australia cricket match?"}' \
  --max-time 90 2>&1 | grep -o '"content":"[^"]*"' | sed 's/"content":"//g' | sed 's/"//g' | tr -d '\n'

echo -e "\n\n=== TEST 3: Simple Question (should NOT ask counter-question) ==="
curl -s -N http://localhost:3000/api/chat/send \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"message": "What is machine learning?"}' \
  --max-time 60 2>&1 | grep -o '"content":"[^"]*"' | sed 's/"content":"//g' | sed 's/"//g' | tr -d '\n'

echo -e "\n"
