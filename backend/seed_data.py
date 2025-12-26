from app import create_app
from app.models import User, Category, db

app = create_app()
app.app_context().push()

# Create test user
user = User.query.filter_by(email="newuser@test.com").first()
if not user:
    user = User(email="newuser@test.com")
    user.set_password("password123")
    db.session.add(user)
    print("Created test user: newuser@test.com")
else:
    print("Test user already exists")

# Create system categories
categories_data = [
    # Food & Dining
    {"name": "Food & Dining", "icon": "restaurant", "color": "#FF6B6B"},
    {"name": "Groceries", "icon": "shopping_basket", "color": "#FF8787"},
    {"name": "Coffee & Tea", "icon": "local_cafe", "color": "#8B4513"},
    {"name": "Fast Food", "icon": "fastfood", "color": "#FFA500"},

    # Transportation
    {"name": "Transportation", "icon": "directions_car", "color": "#4ECDC4"},
    {"name": "Fuel & Gas", "icon": "local_gas_station", "color": "#32CD32"},
    {"name": "Public Transit", "icon": "directions_bus", "color": "#1E90FF"},
    {"name": "Parking", "icon": "local_parking", "color": "#696969"},
    {"name": "Taxi & Ride Share", "icon": "local_taxi", "color": "#FFD700"},

    # Housing
    {"name": "Housing", "icon": "home", "color": "#9370DB"},
    {"name": "Rent", "icon": "house", "color": "#8A2BE2"},
    {"name": "Mortgage", "icon": "cottage", "color": "#6A5ACD"},
    {"name": "Home Maintenance", "icon": "home_repair_service", "color": "#7B68EE"},

    # Shopping
    {"name": "Shopping", "icon": "shopping_bag", "color": "#45B7D1"},
    {"name": "Clothing", "icon": "checkroom", "color": "#FF69B4"},
    {"name": "Electronics", "icon": "devices", "color": "#4169E1"},
    {"name": "Gifts", "icon": "card_giftcard", "color": "#FF1493"},
    {"name": "Personal Care", "icon": "spa", "color": "#DDA0DD"},

    # Entertainment
    {"name": "Entertainment", "icon": "movie", "color": "#FFA07A"},
    {"name": "Movies & Shows", "icon": "theaters", "color": "#FF7F50"},
    {"name": "Music & Concerts", "icon": "music_note", "color": "#FF6347"},
    {"name": "Sports & Fitness", "icon": "fitness_center", "color": "#32CD32"},
    {"name": "Hobbies", "icon": "palette", "color": "#BA55D3"},
    {"name": "Games", "icon": "sports_esports", "color": "#9932CC"},

    # Bills & Utilities
    {"name": "Bills & Utilities", "icon": "receipt_long", "color": "#98D8C8"},
    {"name": "Electricity", "icon": "power", "color": "#FFD700"},
    {"name": "Water", "icon": "water_drop", "color": "#1E90FF"},
    {"name": "Internet & Phone", "icon": "wifi", "color": "#4682B4"},
    {"name": "Cable & Streaming", "icon": "tv", "color": "#FF4500"},

    # Healthcare
    {"name": "Healthcare", "icon": "local_hospital", "color": "#FF8B94"},
    {"name": "Doctor Visits", "icon": "medical_services", "color": "#DC143C"},
    {"name": "Pharmacy", "icon": "local_pharmacy", "color": "#00CED1"},
    {"name": "Dental", "icon": "medical_services", "color": "#20B2AA"},
    {"name": "Vision", "icon": "visibility", "color": "#48D1CC"},
    {"name": "Insurance", "icon": "health_and_safety", "color": "#4682B4"},

    # Education
    {"name": "Education", "icon": "school", "color": "#A8E6CF"},
    {"name": "Tuition", "icon": "account_balance", "color": "#3CB371"},
    {"name": "Books & Supplies", "icon": "menu_book", "color": "#2E8B57"},
    {"name": "Online Courses", "icon": "cast_for_education", "color": "#00FA9A"},

    # Travel
    {"name": "Travel", "icon": "flight", "color": "#FFD3B6"},
    {"name": "Flights", "icon": "flight_takeoff", "color": "#FFA07A"},
    {"name": "Hotels", "icon": "hotel", "color": "#FF8C00"},
    {"name": "Vacation", "icon": "beach_access", "color": "#FF7F50"},

    # Personal & Family
    {"name": "Childcare", "icon": "child_care", "color": "#FFB6C1"},
    {"name": "Pet Care", "icon": "pets", "color": "#DEB887"},
    {"name": "Hair & Beauty", "icon": "content_cut", "color": "#FF69B4"},

    # Financial
    {"name": "Bank Fees", "icon": "account_balance", "color": "#696969"},
    {"name": "Investments", "icon": "trending_up", "color": "#228B22"},
    {"name": "Savings", "icon": "savings", "color": "#32CD32"},
    {"name": "Taxes", "icon": "receipt", "color": "#8B0000"},
    {"name": "Donations", "icon": "volunteer_activism", "color": "#FF6347"},

    # Business
    {"name": "Business Expenses", "icon": "business_center", "color": "#2F4F4F"},
    {"name": "Office Supplies", "icon": "inventory", "color": "#708090"},

    # Subscriptions
    {"name": "Subscriptions", "icon": "subscriptions", "color": "#6495ED"},

    # Miscellaneous
    {"name": "Other", "icon": "category", "color": "#A9A9A9"},
]

for cat_data in categories_data:
    existing = Category.query.filter_by(name=cat_data["name"], user_id=None).first()
    if not existing:
        category = Category(**cat_data, user_id=None)
        db.session.add(category)
        print(f"Created category: {cat_data['name']}")
    else:
        print(f"Category already exists: {cat_data['name']}")

db.session.commit()
print("\nSeeding complete!")
