def test_register_user(client):
    response = client.post('/api/auth/register', json={
        'email': 'newuser@example.com',
        'password': 'password123'
    })
    assert response.status_code == 201
    assert 'User created successfully' in response.json['msg']

def test_login_user(client):
    # First register
    client.post('/api/auth/register', json={
        'email': 'loginuser@example.com',
        'password': 'password123'
    })
    
    # Then login
    response = client.post('/api/auth/login', json={
        'email': 'loginuser@example.com',
        'password': 'password123'
    })
    
    assert response.status_code == 200
    assert 'access_token' in response.json

def test_login_invalid_credentials(client):
    response = client.post('/api/auth/login', json={
        'email': 'wrong@example.com',
        'password': 'wrongpassword'
    })
    assert response.status_code == 401

def test_access_protected_route_without_token(client):
    response = client.get('/api/auth/me')
    assert response.status_code == 401

def test_access_protected_route_with_token(client, auth_header):
    response = client.get('/api/auth/me', headers=auth_header)
    assert response.status_code == 200, f"Status: {response.status_code}, Body: {response.json}"
    assert response.json['email'] == 'test@example.com'
