#!/usr/bin/env python3
"""
Comprehensive API Endpoint Testing Script
Tests all backend API endpoints with authentication
"""

import requests
import json
from datetime import datetime, timedelta
from typing import Optional, Dict, Any

# Configuration
BASE_URL = "http://localhost:5001"
TEST_USER = {
    "email": "newuser@test.com",
    "password": "password123"
}

class APITester:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.access_token: Optional[str] = None
        self.test_results = []

    def log_test(self, endpoint: str, method: str, status: str, details: str):
        """Log test results"""
        result = {
            "endpoint": endpoint,
            "method": method,
            "status": status,
            "details": details
        }
        self.test_results.append(result)

        # Print result
        status_symbol = "✓" if status == "PASS" else "✗"
        print(f"{status_symbol} [{method}] {endpoint}: {details}")

    def headers(self, auth: bool = False) -> Dict[str, str]:
        """Get request headers"""
        h = {"Content-Type": "application/json"}
        if auth and self.access_token:
            h["Authorization"] = f"Bearer {self.access_token}"
        return h

    def test_auth_login(self) -> bool:
        """Test login and get access token"""
        print("\n" + "="*80)
        print("TESTING AUTHENTICATION")
        print("="*80)

        endpoint = "/api/auth/login"
        url = f"{self.base_url}{endpoint}"

        try:
            response = requests.post(url, json=TEST_USER, headers=self.headers())

            if response.status_code == 200:
                data = response.json()
                if "access_token" in data:
                    self.access_token = data["access_token"]
                    self.log_test(endpoint, "POST", "PASS",
                                f"Login successful, token received (length: {len(self.access_token)})")
                    return True
                else:
                    self.log_test(endpoint, "POST", "FAIL",
                                "Response missing access_token")
                    return False
            else:
                self.log_test(endpoint, "POST", "FAIL",
                            f"Status {response.status_code}: {response.text}")
                return False

        except Exception as e:
            self.log_test(endpoint, "POST", "ERROR", str(e))
            return False

    def test_categories_get(self):
        """Test GET /api/categories/"""
        print("\n" + "="*80)
        print("TESTING CATEGORIES ENDPOINTS")
        print("="*80)

        endpoint = "/api/categories/"
        url = f"{self.base_url}{endpoint}"

        # Test without authentication
        try:
            response = requests.get(url)
            if response.status_code == 401:
                self.log_test(endpoint, "GET", "PASS",
                            "Correctly requires authentication (401)")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Should return 401 without auth, got {response.status_code}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

        # Test with authentication
        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(endpoint, "GET", "PASS",
                                f"Returns list with {len(data)} categories")

                    # Verify data structure
                    if data and len(data) > 0:
                        category = data[0]
                        required_fields = ['id', 'name']
                        has_fields = all(field in category for field in required_fields)
                        if has_fields:
                            self.log_test(endpoint, "GET", "PASS",
                                        "Category objects have required fields (id, name)")
                        else:
                            self.log_test(endpoint, "GET", "FAIL",
                                        f"Category missing required fields. Got: {category.keys()}")
                    return data
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Expected list, got {type(data)}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

        return []

    def test_categories_post(self):
        """Test POST /api/categories/"""
        endpoint = "/api/categories/"
        url = f"{self.base_url}{endpoint}"

        test_category = {
            "name": f"Test Category {datetime.now().timestamp()}",
            "icon": "test-icon",
            "color": "#FF5733"
        }

        try:
            response = requests.post(url, json=test_category, headers=self.headers(auth=True))

            if response.status_code == 201:
                data = response.json()
                if data.get('name') == test_category['name']:
                    self.log_test(endpoint, "POST", "PASS",
                                f"Category created successfully with id={data.get('id')}")
                    return data
                else:
                    self.log_test(endpoint, "POST", "FAIL",
                                "Created category data doesn't match input")
            elif response.status_code == 400:
                self.log_test(endpoint, "POST", "FAIL",
                            f"Validation error: {response.json()}")
            else:
                self.log_test(endpoint, "POST", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "POST", "ERROR", str(e))

        return None

    def test_expenses_get(self):
        """Test GET /api/expenses/"""
        print("\n" + "="*80)
        print("TESTING EXPENSES ENDPOINTS")
        print("="*80)

        endpoint = "/api/expenses/"
        url = f"{self.base_url}{endpoint}"

        # Test without authentication
        try:
            response = requests.get(url)
            if response.status_code == 401:
                self.log_test(endpoint, "GET", "PASS",
                            "Correctly requires authentication (401)")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Should return 401 without auth, got {response.status_code}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

        # Test with authentication
        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(endpoint, "GET", "PASS",
                                f"Returns list with {len(data)} expenses")
                    return data
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Expected list, got {type(data)}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

        return []

    def test_expenses_filter_category(self, category_id: int):
        """Test GET /api/expenses/?category_id=X"""
        endpoint = f"/api/expenses/?category_id={category_id}"
        url = f"{self.base_url}{endpoint}"

        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Verify all expenses have the specified category_id
                    correct_filter = all(exp.get('category_id') == category_id for exp in data) if data else True
                    if correct_filter:
                        self.log_test(endpoint, "GET", "PASS",
                                    f"Category filter works, returned {len(data)} expenses")
                    else:
                        self.log_test(endpoint, "GET", "FAIL",
                                    "Filter returned expenses with wrong category_id")
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Expected list, got {type(data)}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

    def test_expenses_filter_date(self):
        """Test GET /api/expenses/?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD"""
        start_date = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
        end_date = datetime.now().strftime('%Y-%m-%d')
        endpoint = f"/api/expenses/?start_date={start_date}&end_date={end_date}"
        url = f"{self.base_url}{endpoint}"

        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(endpoint, "GET", "PASS",
                                f"Date filter works, returned {len(data)} expenses")
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Expected list, got {type(data)}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

    def test_expenses_post(self, category_id: int):
        """Test POST /api/expenses/"""
        endpoint = "/api/expenses/"
        url = f"{self.base_url}{endpoint}"

        test_expense = {
            "amount": 99.99,
            "description": f"Test expense {datetime.now().timestamp()}",
            "date": datetime.now().strftime('%Y-%m-%d'),
            "category_id": category_id
        }

        try:
            response = requests.post(url, json=test_expense, headers=self.headers(auth=True))

            if response.status_code == 201:
                data = response.json()
                if data.get('amount') == test_expense['amount']:
                    self.log_test(endpoint, "POST", "PASS",
                                f"Expense created successfully with id={data.get('id')}")
                    return data
                else:
                    self.log_test(endpoint, "POST", "FAIL",
                                "Created expense data doesn't match input")
            elif response.status_code == 400:
                self.log_test(endpoint, "POST", "FAIL",
                            f"Validation error: {response.json()}")
            else:
                self.log_test(endpoint, "POST", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "POST", "ERROR", str(e))

        return None

    def test_expenses_delete(self, expense_id: int):
        """Test DELETE /api/expenses/<id>"""
        endpoint = f"/api/expenses/{expense_id}"
        url = f"{self.base_url}{endpoint}"

        try:
            response = requests.delete(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                self.log_test(endpoint, "DELETE", "PASS",
                            "Expense deleted successfully")
                return True
            elif response.status_code == 404:
                self.log_test(endpoint, "DELETE", "FAIL",
                            "Expense not found (404)")
            elif response.status_code == 403:
                self.log_test(endpoint, "DELETE", "FAIL",
                            "Unauthorized to delete (403)")
            else:
                self.log_test(endpoint, "DELETE", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "DELETE", "ERROR", str(e))

        return False

    def test_budgets_get(self):
        """Test GET /api/budgets/"""
        print("\n" + "="*80)
        print("TESTING BUDGETS ENDPOINTS")
        print("="*80)

        endpoint = "/api/budgets/"
        url = f"{self.base_url}{endpoint}"

        # Test without authentication
        try:
            response = requests.get(url)
            if response.status_code == 401:
                self.log_test(endpoint, "GET", "PASS",
                            "Correctly requires authentication (401)")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Should return 401 without auth, got {response.status_code}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

        # Test with authentication
        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(endpoint, "GET", "PASS",
                                f"Returns list with {len(data)} budgets")

                    # Verify budget progress fields
                    if data and len(data) > 0:
                        budget = data[0]
                        progress_fields = ['spent', 'remaining', 'percentage']
                        has_progress = all(field in budget for field in progress_fields)
                        if has_progress:
                            self.log_test(endpoint, "GET", "PASS",
                                        "Budget objects include progress fields (spent, remaining, percentage)")
                        else:
                            self.log_test(endpoint, "GET", "FAIL",
                                        f"Budget missing progress fields. Got: {budget.keys()}")
                    return data
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Expected list, got {type(data)}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

        return []

    def test_budgets_post(self, category_id: int):
        """Test POST /api/budgets/"""
        endpoint = "/api/budgets/"
        url = f"{self.base_url}{endpoint}"

        test_budget = {
            "category_id": category_id,
            "monthly_limit": 500.00,
            "alert_threshold": 0.8
        }

        try:
            response = requests.post(url, json=test_budget, headers=self.headers(auth=True))

            if response.status_code == 201:
                data = response.json()
                if data.get('monthly_limit') == test_budget['monthly_limit']:
                    self.log_test(endpoint, "POST", "PASS",
                                f"Budget created successfully with id={data.get('id')}")
                    return data
                else:
                    self.log_test(endpoint, "POST", "FAIL",
                                "Created budget data doesn't match input")
            elif response.status_code == 400:
                error_msg = response.json().get('msg', response.json())
                self.log_test(endpoint, "POST", "FAIL",
                            f"Validation error: {error_msg}")
            else:
                self.log_test(endpoint, "POST", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "POST", "ERROR", str(e))

        return None

    def test_budgets_delete(self, budget_id: int):
        """Test DELETE /api/budgets/<id>"""
        endpoint = f"/api/budgets/{budget_id}"
        url = f"{self.base_url}{endpoint}"

        try:
            response = requests.delete(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                self.log_test(endpoint, "DELETE", "PASS",
                            "Budget deleted successfully")
                return True
            elif response.status_code == 404:
                self.log_test(endpoint, "DELETE", "FAIL",
                            "Budget not found (404)")
            elif response.status_code == 403:
                self.log_test(endpoint, "DELETE", "FAIL",
                            "Unauthorized to delete (403)")
            else:
                self.log_test(endpoint, "DELETE", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "DELETE", "ERROR", str(e))

        return False

    def test_analytics_summary(self):
        """Test GET /api/analytics/summary"""
        print("\n" + "="*80)
        print("TESTING ANALYTICS ENDPOINTS")
        print("="*80)

        endpoint = "/api/analytics/summary"
        url = f"{self.base_url}{endpoint}"

        # Test without authentication
        try:
            response = requests.get(url)
            if response.status_code == 401:
                self.log_test(endpoint, "GET", "PASS",
                            "Correctly requires authentication (401)")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Should return 401 without auth, got {response.status_code}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

        # Test with authentication
        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                required_fields = ['total_expenses', 'monthly_average']
                has_fields = all(field in data for field in required_fields)

                if has_fields:
                    self.log_test(endpoint, "GET", "PASS",
                                f"Returns summary (total: {data['total_expenses']}, avg: {data['monthly_average']:.2f})")
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Missing required fields. Got: {data.keys()}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

    def test_analytics_by_category(self):
        """Test GET /api/analytics/by-category"""
        endpoint = "/api/analytics/by-category"
        url = f"{self.base_url}{endpoint}"

        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(endpoint, "GET", "PASS",
                                f"Returns category breakdown with {len(data)} categories")

                    # Verify data structure
                    if data and len(data) > 0:
                        item = data[0]
                        required_fields = ['category', 'color', 'amount']
                        has_fields = all(field in item for field in required_fields)
                        if has_fields:
                            self.log_test(endpoint, "GET", "PASS",
                                        "Category breakdown has required fields (category, color, amount)")
                        else:
                            self.log_test(endpoint, "GET", "FAIL",
                                        f"Breakdown item missing required fields. Got: {item.keys()}")
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Expected list, got {type(data)}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

    def test_analytics_trends(self):
        """Test GET /api/analytics/trends"""
        endpoint = "/api/analytics/trends"
        url = f"{self.base_url}{endpoint}"

        try:
            response = requests.get(url, headers=self.headers(auth=True))

            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test(endpoint, "GET", "PASS",
                                f"Returns monthly trends with {len(data)} months")

                    # Verify data structure
                    if data and len(data) > 0:
                        item = data[0]
                        required_fields = ['month', 'amount']
                        has_fields = all(field in item for field in required_fields)
                        if has_fields:
                            self.log_test(endpoint, "GET", "PASS",
                                        "Trends have required fields (month, amount)")
                        else:
                            self.log_test(endpoint, "GET", "FAIL",
                                        f"Trend item missing required fields. Got: {item.keys()}")
                else:
                    self.log_test(endpoint, "GET", "FAIL",
                                f"Expected list, got {type(data)}")
            else:
                self.log_test(endpoint, "GET", "FAIL",
                            f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test(endpoint, "GET", "ERROR", str(e))

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*80)
        print("TEST SUMMARY")
        print("="*80)

        total = len(self.test_results)
        passed = sum(1 for r in self.test_results if r['status'] == 'PASS')
        failed = sum(1 for r in self.test_results if r['status'] == 'FAIL')
        errors = sum(1 for r in self.test_results if r['status'] == 'ERROR')

        print(f"\nTotal Tests: {total}")
        print(f"Passed: {passed} ({passed/total*100:.1f}%)")
        print(f"Failed: {failed} ({failed/total*100:.1f}%)")
        print(f"Errors: {errors} ({errors/total*100:.1f}%)")

        if failed > 0:
            print("\nFailed Tests:")
            for r in self.test_results:
                if r['status'] == 'FAIL':
                    print(f"  - [{r['method']}] {r['endpoint']}: {r['details']}")

        if errors > 0:
            print("\nError Tests:")
            for r in self.test_results:
                if r['status'] == 'ERROR':
                    print(f"  - [{r['method']}] {r['endpoint']}: {r['details']}")

def main():
    """Main test execution"""
    print("="*80)
    print("API ENDPOINT COMPREHENSIVE TEST SUITE")
    print("="*80)
    print(f"Base URL: {BASE_URL}")
    print(f"Test User: {TEST_USER['email']}")
    print("="*80)

    tester = APITester(BASE_URL)

    # Step 1: Authenticate
    if not tester.test_auth_login():
        print("\nERROR: Authentication failed. Cannot proceed with tests.")
        return

    # Step 2: Test Categories
    categories = tester.test_categories_get()
    new_category = tester.test_categories_post()

    # Step 3: Test Expenses
    expenses = tester.test_expenses_get()

    # Get a category ID for testing
    category_id = None
    if categories and len(categories) > 0:
        category_id = categories[0]['id']
    elif new_category:
        category_id = new_category['id']

    if category_id:
        # Test expense filtering
        tester.test_expenses_filter_category(category_id)
        tester.test_expenses_filter_date()

        # Test expense creation and deletion
        new_expense = tester.test_expenses_post(category_id)
        if new_expense:
            tester.test_expenses_delete(new_expense['id'])
    else:
        print("\nWARNING: No category ID available for expense tests")

    # Step 4: Test Budgets
    budgets = tester.test_budgets_get()

    if category_id:
        new_budget = tester.test_budgets_post(category_id)
        if new_budget:
            tester.test_budgets_delete(new_budget['id'])
    else:
        print("\nWARNING: No category ID available for budget tests")

    # Step 5: Test Analytics
    tester.test_analytics_summary()
    tester.test_analytics_by_category()
    tester.test_analytics_trends()

    # Print summary
    tester.print_summary()

if __name__ == "__main__":
    main()
