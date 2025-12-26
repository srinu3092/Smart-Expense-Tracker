from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import Budget, Category, Expense, db
from ..schemas import BudgetSchema
from sqlalchemy import func
from datetime import datetime

budgets_bp = Blueprint('budgets', __name__)
budget_schema = BudgetSchema()
budgets_schema = BudgetSchema(many=True)

@budgets_bp.route('/', methods=['GET'])
@jwt_required()
def get_budgets():
    """
    Get user budgets with progress info
    ---
    tags:
      - Budgets
    security:
      - BearerAuth: []
    responses:
      200:
        description: List of budgets with current spending
        schema:
          type: array
          items:
            $ref: '#/definitions/Budget'
    """
    current_user_id = int(get_jwt_identity())
    budgets = Budget.query.filter_by(user_id=current_user_id).all()
    
    # Calculate spent amount for each budget's category for current month
    current_month_start = datetime.utcnow().replace(day=1)
    
    budget_data = []
    for budget in budgets:
        spent = db.session.query(func.sum(Expense.amount))\
            .filter(
                Expense.category_id == budget.category_id,
                Expense.user_id == current_user_id,
                Expense.date >= current_month_start
            ).scalar() or 0
            
        data = budget_schema.dump(budget)
        data['spent'] = spent
        data['remaining'] = budget.monthly_limit - spent
        data['percentage'] = (spent / budget.monthly_limit) * 100 if budget.monthly_limit > 0 else 0
        budget_data.append(data)
        
    return jsonify(budget_data), 200

@budgets_bp.route('/', methods=['POST'])
@jwt_required()
def create_budget():
    """
    Set a budget for a category
    ---
    tags:
      - Budgets
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            category_id:
              type: integer
            monthly_limit:
              type: number
            alert_threshold:
              type: number
              default: 0.8
          required:
            - category_id
            - monthly_limit
    responses:
      201:
        description: Budget set
      400:
        description: Validation error or budget exists
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json()

    errors = budget_schema.validate(data)
    if errors:
        return jsonify(errors), 400
        
    # Check if budget already exists for category
    existing_budget = Budget.query.filter_by(
        user_id=current_user_id, 
        category_id=data['category_id']
    ).first()
    
    if existing_budget:
        return jsonify({"msg": "Budget already exists for this category"}), 400
        
    new_budget = Budget(
        monthly_limit=data['monthly_limit'],
        alert_threshold=data.get('alert_threshold', 0.8),
        category_id=data['category_id'],
        user_id=current_user_id
    )
    
    db.session.add(new_budget)
    db.session.commit()
    
    return jsonify(budget_schema.dump(new_budget)), 201

@budgets_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_budget(id):
    """
    Update a budget
    ---
    tags:
      - Budgets
    security:
      - BearerAuth: []
    parameters:
      - name: id
        in: path
        type: integer
        required: true
      - in: body
        name: body
        schema:
          type: object
          properties:
            monthly_limit:
              type: number
            alert_threshold:
              type: number
    responses:
      200:
        description: Budget updated
      403:
        description: Unauthorized
      404:
        description: Budget not found
    """
    current_user_id = int(get_jwt_identity())
    budget = Budget.query.get_or_404(id)

    if budget.user_id != current_user_id:
        return jsonify({"msg": "Unauthorized"}), 403

    data = request.get_json()

    if 'monthly_limit' in data:
        budget.monthly_limit = data['monthly_limit']
    if 'alert_threshold' in data:
        budget.alert_threshold = data['alert_threshold']

    db.session.commit()

    return jsonify(budget_schema.dump(budget)), 200

@budgets_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_budget(id):
    """
    Delete a budget
    ---
    tags:
      - Budgets
    security:
      - BearerAuth: []
    parameters:
      - name: id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Budget deleted
      403:
        description: Unauthorized
      404:
        description: Budget not found
    """
    current_user_id = int(get_jwt_identity())
    budget = Budget.query.get_or_404(id)

    if budget.user_id != current_user_id:
        return jsonify({"msg": "Unauthorized"}), 403
        
    db.session.delete(budget)
    db.session.commit()
    
    return jsonify({"msg": "Budget deleted"}), 200
