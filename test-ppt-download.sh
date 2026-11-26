#!/bin/bash

TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWszNXF1anUwMDAwdXZxdWx5MzZ2a2tqIiwiZW1haWwiOiJ0dXNoYXJhZ3Jhd2FsMDUyNDFAZ21haWwuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3Njc5MTAzODIsImV4cCI6MTc2NzkxMzk4Mn0.yxSm_6b0EFFPFQ_bqd4TdvPIbmSe7Mg71mrR2C6a4BQ"

echo "Testing PPT Download (POST) - Professional Style..."
curl -s -X POST http://localhost:3000/api/generate/ppt \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"topic": "Introduction to Artificial Intelligence", "slideCount": 6, "style": "professional"}' \
  --max-time 180 \
  --output /tmp/test_ai_professional.pptx

if [ -f /tmp/test_ai_professional.pptx ]; then
  echo "File created successfully!"
  ls -la /tmp/test_ai_professional.pptx
  file /tmp/test_ai_professional.pptx
else
  echo "File creation failed!"
fi
