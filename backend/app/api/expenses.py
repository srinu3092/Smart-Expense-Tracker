from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from ..models import Expense, Category, db
from ..schemas import ExpenseSchema

expenses_bp = Blueprint('expenses', __name__)
expense_schema = ExpenseSchema()
expenses_schema = ExpenseSchema(many=True)

@expenses_bp.route('/', methods=['GET'])
@jwt_required()
def get_expenses():
    """
    Get user expenses
    ---
    tags:
      - Expenses
    security:
      - BearerAuth: []
    parameters:
      - name: category_id
        in: query
        type: integer
      - name: start_date
        in: query
        type: string
        format: date
      - name: end_date
        in: query
        type: string
        format: date
    responses:
      200:
        description: List of expenses
        schema:
          type: array
          items:
            $ref: '#/definitions/Expense'
    """
    current_user_id = int(get_jwt_identity())
    query = Expense.query.filter_by(user_id=current_user_id)
    
    # Optional filters
    category_id = request.args.get('category_id')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    if category_id:
        query = query.filter_by(category_id=category_id)
    if start_date:
        query = query.filter(Expense.date >= datetime.strptime(start_date, '%Y-%m-%d').date())
    if end_date:
        query = query.filter(Expense.date <= datetime.strptime(end_date, '%Y-%m-%d').date())
        
    expenses = query.order_by(Expense.date.desc()).all()
    return jsonify(expenses_schema.dump(expenses)), 200

@expenses_bp.route('/', methods=['POST'])
@jwt_required()
def create_expense():
    """
    Create a new expense
    ---
    tags:
      - Expenses
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            amount:
              type: number
            description:
              type: string
            date:
              type: string
              format: date
            category_id:
              type: integer
          required:
            - amount
            - category_id
    responses:
      201:
        description: Expense created
      400:
        description: Validation error
      403:
        description: Unauthorized category
      404:
        description: Category not found
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json()

    errors = expense_schema.validate(data)
    if errors:
        return jsonify(errors), 400
        
    # Verify category belongs to user or is system category
    category = Category.query.get(data['category_id'])
    if not category:
        return jsonify({"msg": "Category not found"}), 404
        
    if category.user_id is not None and category.user_id != current_user_id:
        return jsonify({"msg": "Unauthorized category"}), 403
    
    expense_date = datetime.strptime(data.get('date'), '%Y-%m-%d').date() if data.get('date') else datetime.utcnow().date()

    new_expense = Expense(
        amount=data['amount'],
        description=data.get('description'),
        date=expense_date,
        category_id=data['category_id'],
        user_id=current_user_id
    )
    
    db.session.add(new_expense)
    db.session.commit()
    
    return jsonify(expense_schema.dump(new_expense)), 201

@expenses_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_expense(id):
    """
    Delete an expense
    ---
    tags:
      - Expenses
    security:
      - BearerAuth: []
    parameters:
      - name: id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Expense deleted
      403:
        description: Unauthorized
      404:
        description: Expense not found
    """
    current_user_id = int(get_jwt_identity())
    expense = Expense.query.get_or_404(id)

    if expense.user_id != current_user_id:
        return jsonify({"msg": "Unauthorized"}), 403
        
    db.session.delete(expense)
    db.session.commit()
    
    return jsonify({"msg": "Expense deleted"}), 200
