#!/bin/bash

TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWszNXF1anUwMDAwdXZxdWx5MzZ2a2tqIiwiZW1haWwiOiJ0dXNoYXJhZ3Jhd2FsMDUyNDFAZ21haWwuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3Njc5MTAzODIsImV4cCI6MTc2NzkxMzk4Mn0.yxSm_6b0EFFPFQ_bqd4TdvPIbmSe7Mg71mrR2C6a4BQ"

echo "============================================"
echo "TEST 1: Current News Question"
echo "============================================"
curl -s -N http://localhost:3000/api/chat/send \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"message": "What are the latest news headlines today?"}' \
  --max-time 60 2>&1

echo -e "\n\n============================================"
echo "TEST 2: Specific Current Event"
echo "============================================"
curl -s -N http://localhost:3000/api/chat/send \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"message": "Who is the current president of USA in 2025?"}' \
  --max-time 60 2>&1

echo -e "\n\n============================================"
echo "TEST 3: Recent Tech News"
echo "============================================"
curl -s -N http://localhost:3000/api/chat/send \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"message": "What is the latest iPhone model released?"}' \
  --max-time 60 2>&1
