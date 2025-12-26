#!/bin/bash

# Smart Expense Tracker - Complete Flow Test
# This script tests all major user flows in the application

BASE_URL="http://localhost:3000/api"
EMAIL="flowtest@demo.com"
PASSWORD="test123"

echo "========================================="
echo "Smart Expense Tracker - Flow Test"
echo "========================================="
echo ""

# Test 1: Registration
echo "1. Testing Registration..."
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
echo "   Response: $REGISTER_RESPONSE"
echo ""

# Test 2: Login
echo "2. Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
echo "   Got Token: ${TOKEN:0:50}..."
echo ""

# Test 3: Get Profile
echo "3. Testing Get User Profile..."
PROFILE=$(curl -s -H "Authorization: Bearer $TOKEN" $BASE_URL/auth/me)
echo "   Profile: $PROFILE"
echo ""

# Test 4: List Categories
echo "4. Testing List Categories..."
CATEGORIES=$(curl -s -H "Authorization: Bearer $TOKEN" $BASE_URL/categories/)
echo "   Categories: $CATEGORIES"
CATEGORY_ID=$(echo $CATEGORIES | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
echo "   Using Category ID: $CATEGORY_ID"
echo ""

# Test 5: Create Custom Category
echo "5. Testing Create Custom Category..."
CUSTOM_CAT=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Category","icon":"star","color":"#FF5733"}' \
  $BASE_URL/categories/)
echo "   Created: $CUSTOM_CAT"
echo ""

# Test 6: Create Expense
echo "6. Testing Create Expense..."
EXPENSE=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"amount\":50.00,\"description\":\"Test Expense\",\"category_id\":$CATEGORY_ID,\"date\":\"2025-12-26\"}" \
  $BASE_URL/expenses/)
echo "   Created: $EXPENSE"
EXPENSE_ID=$(echo $EXPENSE | grep -o '"id":[0-9]*' | cut -d':' -f2)
echo ""

# Test 7: List Expenses
echo "7. Testing List Expenses..."
EXPENSES=$(curl -s -H "Authorization: Bearer $TOKEN" $BASE_URL/expenses/)
echo "   Expenses: $EXPENSES"
echo ""

# Test 8: Filter Expenses by Category
echo "8. Testing Filter Expenses by Category..."
FILTERED=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/expenses/?category_id=$CATEGORY_ID")
echo "   Filtered: $FILTERED"
echo ""

# Test 9: Create Budget
echo "9. Testing Create Budget..."
BUDGET=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"monthly_limit\":500.00,\"category_id\":$CATEGORY_ID,\"alert_threshold\":0.8}" \
  $BASE_URL/budgets/)
echo "   Created: $BUDGET"
BUDGET_ID=$(echo $BUDGET | grep -o '"id":[0-9]*' | cut -d':' -f2)
echo ""

# Test 10: List Budgets
echo "10. Testing List Budgets with Progress..."
BUDGETS=$(curl -s -H "Authorization: Bearer $TOKEN" $BASE_URL/budgets/)
echo "   Budgets: $BUDGETS"
echo ""

# Test 11: Analytics Summary
echo "11. Testing Analytics Summary..."
SUMMARY=$(curl -s -H "Authorization: Bearer $TOKEN" $BASE_URL/analytics/summary)
echo "   Summary: $SUMMARY"
echo ""

# Test 12: Analytics by Category
echo "12. Testing Analytics by Category..."
BY_CATEGORY=$(curl -s -H "Authorization: Bearer $TOKEN" $BASE_URL/analytics/by-category)
echo "   By Category: $BY_CATEGORY"
echo ""

# Test 13: Analytics Trends
echo "13. Testing Analytics Trends..."
TRENDS=$(curl -s -H "Authorization: Bearer $TOKEN" $BASE_URL/analytics/trends)
echo "   Trends: $TRENDS"
echo ""

# Test 14: Delete Expense
echo "14. Testing Delete Expense..."
if [ ! -z "$EXPENSE_ID" ]; then
  DELETE_EXP=$(curl -s -X DELETE -H "Authorization: Bearer $TOKEN" "$BASE_URL/expenses/$EXPENSE_ID")
  echo "   Response: $DELETE_EXP"
else
  echo "   Skipped: No expense ID"
fi
echo ""

# Test 15: Delete Budget
echo "15. Testing Delete Budget..."
if [ ! -z "$BUDGET_ID" ]; then
  DELETE_BUD=$(curl -s -X DELETE -H "Authorization: Bearer $TOKEN" "$BASE_URL/budgets/$BUDGET_ID")
  echo "   Response: $DELETE_BUD"
else
  echo "   Skipped: No budget ID"
fi
echo ""

echo "========================================="
echo "All Tests Completed!"
echo "========================================="
