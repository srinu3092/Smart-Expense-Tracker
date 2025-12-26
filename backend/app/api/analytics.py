from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from datetime import datetime, timedelta
from ..models import Expense, Category, db

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_summary():
    """
    Get financial summary for a time period
    ---
    tags:
      - Analytics
    security:
      - BearerAuth: []
    parameters:
      - name: days
        in: query
        type: integer
        description: Number of days to look back (default 30)
    responses:
      200:
        description: Total expenses, count, and average
        schema:
          type: object
          properties:
            total_expenses:
              type: number
            expense_count:
              type: integer
            average_expense:
              type: number
    """
    current_user_id = int(get_jwt_identity())
    days = request.args.get('days', 30, type=int)

    # Calculate date range
    end_date = datetime.utcnow().date()
    start_date = end_date - timedelta(days=days)

    # Get expenses in the date range
    expenses_query = Expense.query.filter(
        Expense.user_id == current_user_id,
        Expense.date >= start_date,
        Expense.date <= end_date
    )

    # Calculate total expenses
    total_expenses = db.session.query(func.sum(Expense.amount))\
        .filter(
            Expense.user_id == current_user_id,
            Expense.date >= start_date,
            Expense.date <= end_date
        ).scalar() or 0

    # Get expense count
    expense_count = expenses_query.count()

    # Calculate average expense
    average_expense = total_expenses / expense_count if expense_count > 0 else 0

    return jsonify({
        "total_expenses": total_expenses,
        "expense_count": expense_count,
        "average_expense": average_expense,
        "period_start": start_date.isoformat(),
        "period_end": end_date.isoformat()
    }), 200

@analytics_bp.route('/by-category', methods=['GET'])
@jwt_required()
def get_expenses_by_category():
    """
    Get spending breakdown by category for a time period
    ---
    tags:
      - Analytics
    security:
      - BearerAuth: []
    parameters:
      - name: days
        in: query
        type: integer
        description: Number of days to look back (default 30)
    responses:
      200:
        description: Category breakdown with percentages
        schema:
          type: array
          items:
            type: object
            properties:
              category_id:
                type: integer
              category_name:
                type: string
              total_amount:
                type: number
              percentage:
                type: number
    """
    current_user_id = int(get_jwt_identity())
    days = request.args.get('days', 30, type=int)

    # Calculate date range
    end_date = datetime.utcnow().date()
    start_date = end_date - timedelta(days=days)

    # Get total expenses for percentage calculation
    total_expenses = db.session.query(func.sum(Expense.amount))\
        .filter(
            Expense.user_id == current_user_id,
            Expense.date >= start_date,
            Expense.date <= end_date
        ).scalar() or 0

    # Query to group expenses by category and sum amounts
    results = db.session.query(
        Category.id,
        Category.name,
        func.sum(Expense.amount).label('total')
    ).join(Expense)\
        .filter(
            Expense.user_id == current_user_id,
            Expense.date >= start_date,
            Expense.date <= end_date
        )\
        .group_by(Category.id, Category.name)\
        .order_by(func.sum(Expense.amount).desc())\
        .all()

    data = [{
        "category_id": r[0],
        "category_name": r[1],
        "total_amount": float(r[2]),
        "percentage": (float(r[2]) / total_expenses * 100) if total_expenses > 0 else 0
    } for r in results]

    return jsonify(data), 200

@analytics_bp.route('/trends', methods=['GET'])
@jwt_required()
def get_spending_trends():
    """
    Get monthly spending trends (last 6 months)
    ---
    tags:
      - Analytics
    security:
      - BearerAuth: []
    responses:
      200:
        description: Monthly spending history
        schema:
          type: array
          items:
            type: object
            properties:
              month:
                type: string
                description: Format YYYY-MM
              amount:
                type: number
    """
    current_user_id = int(get_jwt_identity())

    # Get expenses for the last 6 months
    six_months_ago = datetime.utcnow().date() - timedelta(days=180)
    
    # Group by Month-Year (Truncate date to month)
    # Note: SQLite and Postgres have different date functions. Assuming Postgres as per Plan.
    # For Postgres: func.to_char(Expense.date, 'YYYY-MM')
    
    results = db.session.query(
        func.to_char(Expense.date, 'YYYY-MM').label('month'), 
        func.sum(Expense.amount)
    ).filter(
        Expense.user_id == current_user_id,
        Expense.date >= six_months_ago
    ).group_by('month').order_by('month').all()
    
    data = [{
        "month": r[0],
        "amount": r[1]
    } for r in results]
    
    return jsonify(data), 200
