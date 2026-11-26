#!/bin/bash

TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWszNXF1anUwMDAwdXZxdWx5MzZ2a2tqIiwiZW1haWwiOiJ0dXNoYXJhZ3Jhd2FsMDUyNDFAZ21haWwuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE3Njc5MTAzODIsImV4cCI6MTc2NzkxMzk4Mn0.yxSm_6b0EFFPFQ_bqd4TdvPIbmSe7Mg71mrR2C6a4BQ"

echo "Testing PPT Preview - CREATIVE Style..."
curl -s -X PUT http://localhost:3000/api/generate/ppt \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"topic": "Future of Space Travel", "slideCount": 5, "style": "creative"}' \
  --max-time 120

echo -e "\n\nTesting PPT Preview - MINIMAL Style..."
curl -s -X PUT http://localhost:3000/api/generate/ppt \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=${TOKEN}" \
  -d '{"topic": "Mindfulness and Productivity", "slideCount": 5, "style": "minimal"}' \
  --max-time 120
