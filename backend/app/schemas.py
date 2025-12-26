from marshmallow import Schema, fields, validate

class CategorySchema(Schema):
    id = fields.Int(dump_only=True)
    name = fields.Str(required=True, validate=validate.Length(min=1, max=50))
    icon = fields.Str(validate=validate.Length(max=50))
    color = fields.Str(validate=validate.Length(max=20))

class ExpenseSchema(Schema):
    id = fields.Int(dump_only=True)
    amount = fields.Float(required=True, validate=validate.Range(min=0))
    description = fields.Str(validate=validate.Length(max=200))
    date = fields.Date(format='%Y-%m-%d')
    category_id = fields.Int(required=True)
    category = fields.Nested(CategorySchema, dump_only=True)

class BudgetSchema(Schema):
    id = fields.Int(dump_only=True)
    monthly_limit = fields.Float(required=True, validate=validate.Range(min=0))
    alert_threshold = fields.Float(load_default=0.8, validate=validate.Range(min=0, max=1))
    category_id = fields.Int(required=True)
    category = fields.Nested(CategorySchema, dump_only=True)

