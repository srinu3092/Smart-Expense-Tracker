from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models import Category, db
from ..schemas import CategorySchema

categories_bp = Blueprint('categories', __name__)
category_schema = CategorySchema()
categories_schema = CategorySchema(many=True)

@categories_bp.route('/', methods=['GET'])
@jwt_required()
def get_categories():
    """
    Get all categories (system + user specific)
    ---
    tags:
      - Categories
    security:
      - BearerAuth: []
    responses:
      200:
        description: List of categories
        schema:
          type: array
          items:
            $ref: '#/definitions/Category'
    """
    current_user_id = int(get_jwt_identity())
    # Fetch system categories (user_id is None) and user-specific categories
    categories = Category.query.filter(
        (Category.user_id == None) | (Category.user_id == current_user_id)
    ).all()
    return jsonify(categories_schema.dump(categories)), 200

@categories_bp.route('/', methods=['POST'])
@jwt_required()
def create_category():
    """
    Create a new user-specific category
    ---
    tags:
      - Categories
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            name:
              type: string
            icon:
              type: string
            color:
              type: string
          required:
            - name
    responses:
      201:
        description: Category created
        schema:
          $ref: '#/definitions/Category'
      400:
        description: Validation error
    """
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    errors = category_schema.validate(data)
    if errors:
        return jsonify(errors), 400
        
    new_category = Category(
        name=data['name'],
        icon=data.get('icon'),
        color=data.get('color'),
        user_id=current_user_id
    )
    
    db.session.add(new_category)
    db.session.commit()
    
    return jsonify(category_schema.dump(new_category)), 201
