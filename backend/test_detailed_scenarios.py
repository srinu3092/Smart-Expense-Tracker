#!/usr/bin/env python3
"""
Detailed scenario testing with real data
"""

import requests
import json
from datetime import datetime, timedelta

BASE_URL = "http://localhost:5001"
TEST_USER = {
    "email": "newuser@test.com",
    "password": "password123"
}

def login():
    """Login and get token"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json=TEST_USER)
    if response.status_code == 200:
        return response.json()["access_token"]
    return None

def headers(token):
    """Get auth headers"""
    return {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {token}"
    }

def main():
    print("="*80)
    print("DETAILED SCENARIO TESTING")
    print("="*80)

    # Login
    token = login()
    if not token:
        print("ERROR: Could not login")
        return

    print("\n1. Testing Multiple Expense Creation with Different Categories")
    print("-" * 80)

    # Get categories
    response = requests.get(f"{BASE_URL}/api/categories/", headers=headers(token))
    categories = response.json()
    print(f"Found {len(categories)} categories")

    # Create multiple expenses across different categories and dates
    expenses_data = [
        {"amount": 45.50, "description": "Lunch at restaurant", "category_id": 1, "date": "2025-12-01"},
        {"amount": 120.00, "description": "Grocery shopping", "category_id": 1, "date": "2025-12-05"},
        {"amount": 30.00, "description": "Gas", "category_id": 2, "date": "2025-12-03"},
        {"amount": 50.00, "description": "Uber rides", "category_id": 2, "date": "2025-12-10"},
        {"amount": 89.99, "description": "Clothes", "category_id": 3, "date": "2025-12-07"},
        {"amount": 15.00, "description": "Movie tickets", "category_id": 4, "date": "2025-12-12"},
        {"amount": 150.00, "description": "Electric bill", "category_id": 5, "date": "2025-12-01"},
        {"amount": 25.00, "description": "Pharmacy", "category_id": 6, "date": "2025-12-08"},
        {"amount": 75.00, "description": "Dinner date", "category_id": 1, "date": "2025-11-25"},
        {"amount": 200.00, "description": "Online course", "category_id": 7, "date": "2025-11-20"},
    ]

    created_expense_ids = []
    for exp_data in expenses_data:
        response = requests.post(f"{BASE_URL}/api/expenses/", json=exp_data, headers=headers(token))
        if response.status_code == 201:
            expense = response.json()
            created_expense_ids.append(expense['id'])
            print(f"  ✓ Created expense: ${exp_data['amount']} - {exp_data['description']}")
        else:
            print(f"  ✗ Failed to create: {exp_data['description']} - {response.json()}")

    print(f"\nCreated {len(created_expense_ids)} expenses")

    # Test 2: Filter by category
    print("\n2. Testing Category Filtering")
    print("-" * 80)
    response = requests.get(f"{BASE_URL}/api/expenses/?category_id=1", headers=headers(token))
    food_expenses = response.json()
    total_food = sum(e['amount'] for e in food_expenses)
    print(f"Food & Dining expenses: {len(food_expenses)} transactions, Total: ${total_food:.2f}")

    # Test 3: Filter by date range
    print("\n3. Testing Date Range Filtering")
    print("-" * 80)
    response = requests.get(
        f"{BASE_URL}/api/expenses/?start_date=2025-12-01&end_date=2025-12-31",
        headers=headers(token)
    )
    dec_expenses = response.json()
    total_dec = sum(e['amount'] for e in dec_expenses)
    print(f"December expenses: {len(dec_expenses)} transactions, Total: ${total_dec:.2f}")

    # Test 4: Analytics Summary
    print("\n4. Testing Analytics Summary")
    print("-" * 80)
    response = requests.get(f"{BASE_URL}/api/analytics/summary", headers=headers(token))
    summary = response.json()
    print(f"Total Expenses: ${summary['total_expenses']:.2f}")
    print(f"Monthly Average: ${summary['monthly_average']:.2f}")

    # Test 5: Analytics by Category
    print("\n5. Testing Category Breakdown")
    print("-" * 80)
    response = requests.get(f"{BASE_URL}/api/analytics/by-category", headers=headers(token))
    category_breakdown = response.json()
    print(f"Spending by category:")
    for item in sorted(category_breakdown, key=lambda x: x['amount'], reverse=True):
        print(f"  {item['category']:20s}: ${item['amount']:>8.2f}")

    # Test 6: Monthly Trends
    print("\n6. Testing Monthly Trends")
    print("-" * 80)
    response = requests.get(f"{BASE_URL}/api/analytics/trends", headers=headers(token))
    trends = response.json()
    print(f"Monthly spending trends:")
    for trend in sorted(trends, key=lambda x: x['month']):
        print(f"  {trend['month']}: ${trend['amount']:.2f}")

    # Test 7: Create Budgets
    print("\n7. Testing Budget Creation and Tracking")
    print("-" * 80)
    budgets_data = [
        {"category_id": 1, "monthly_limit": 200.00, "alert_threshold": 0.8},
        {"category_id": 2, "monthly_limit": 100.00, "alert_threshold": 0.75},
        {"category_id": 3, "monthly_limit": 150.00, "alert_threshold": 0.9},
    ]

    for budget_data in budgets_data:
        response = requests.post(f"{BASE_URL}/api/budgets/", json=budget_data, headers=headers(token))
        if response.status_code == 201:
            print(f"  ✓ Created budget for category {budget_data['category_id']}: ${budget_data['monthly_limit']}")
        else:
            print(f"  ✗ Failed: {response.json()}")

    # Test 8: Get Budgets with Progress
    print("\n8. Testing Budget Progress Tracking")
    print("-" * 80)
    response = requests.get(f"{BASE_URL}/api/budgets/", headers=headers(token))
    budgets = response.json()
    print(f"Budget tracking:")
    for budget in budgets:
        category_name = next((c['name'] for c in categories if c['id'] == budget['category_id']), 'Unknown')
        print(f"  {category_name:20s}:")
        print(f"    Limit: ${budget['monthly_limit']:.2f}")
        print(f"    Spent: ${budget['spent']:.2f}")
        print(f"    Remaining: ${budget['remaining']:.2f}")
        print(f"    Progress: {budget['percentage']:.1f}%")
        if budget['percentage'] >= budget['alert_threshold'] * 100:
            print(f"    ⚠️  WARNING: Approaching budget limit!")

    # Test 9: Error Handling - Invalid expense
    print("\n9. Testing Error Handling")
    print("-" * 80)

    # Missing required field
    response = requests.post(
        f"{BASE_URL}/api/expenses/",
        json={"description": "Missing amount"},
        headers=headers(token)
    )
    print(f"  Missing required field: {response.status_code} - {'✓ Rejected' if response.status_code == 400 else '✗ Should reject'}")

    # Invalid category
    response = requests.post(
        f"{BASE_URL}/api/expenses/",
        json={"amount": 50, "category_id": 99999},
        headers=headers(token)
    )
    print(f"  Invalid category: {response.status_code} - {'✓ Rejected' if response.status_code == 404 else '✗ Should reject'}")

    # Delete non-existent expense
    response = requests.delete(f"{BASE_URL}/api/expenses/99999", headers=headers(token))
    print(f"  Delete non-existent: {response.status_code} - {'✓ Not found' if response.status_code == 404 else '✗ Should return 404'}")

    # Test 10: Create custom category
    print("\n10. Testing Custom User Category")
    print("-" * 80)
    custom_category = {
        "name": "My Custom Category",
        "icon": "custom_icon",
        "color": "#FF00FF"
    }
    response = requests.post(f"{BASE_URL}/api/categories/", json=custom_category, headers=headers(token))
    if response.status_code == 201:
        custom_cat = response.json()
        print(f"  ✓ Created custom category: {custom_cat['name']} (ID: {custom_cat['id']})")

        # Create expense with custom category
        response = requests.post(
            f"{BASE_URL}/api/expenses/",
            json={"amount": 99.99, "description": "Custom category test", "category_id": custom_cat['id']},
            headers=headers(token)
        )
        print(f"  ✓ Created expense with custom category: ${response.json()['amount']}")
    else:
        print(f"  ✗ Failed to create custom category")

    print("\n" + "="*80)
    print("DETAILED TESTING COMPLETE")
    print("="*80)

if __name__ == "__main__":
    main()
