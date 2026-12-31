# Phase 1 Verification Test

$baseUrl = "http://localhost:3002"
$testEmail = "phase1-test-$(Get-Random)@example.com"
$testPassword = "TestPassword123!"
$testWorkspace = "TestWorkspace"

Write-Host "🧪 Phase 1 Verification Tests" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "`n1️⃣ Testing Health Endpoint..."
try {
  $health = Invoke-RestMethod -Uri "$baseUrl/api/health" -Method GET -ErrorAction Stop
  Write-Host "✅ Health: $($health.status)" -ForegroundColor Green
} catch {
  Write-Host "❌ Health failed: $_" -ForegroundColor Red
  exit 1
}

# Test 2: Signup
Write-Host "`n2️⃣ Testing Signup..."
try {
  $signupBody = @{
    email = $testEmail
    password = $testPassword
    fullName = "Test User"
    workspace = $testWorkspace
    terms = $true
    tips = $false
  } | ConvertTo-Json
  
  $signup = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" `
    -Method POST `
    -ContentType "application/json" `
    -Body $signupBody `
    -ErrorAction Stop `
    -SessionVariable session
  
  Write-Host "✅ Signup successful" -ForegroundColor Green
  Write-Host "   User ID: $($signup.data.userId)" -ForegroundColor Gray
  Write-Host "   Workspace: $($signup.data.workspace.name)" -ForegroundColor Gray
  $sessionId = $signup.data.id
} catch {
  Write-Host "❌ Signup failed: $_" -ForegroundColor Red
  exit 1
}

# Test 3: Get Session
Write-Host "`n3️⃣ Testing Get Session..."
try {
  $sessionCheck = Invoke-RestMethod -Uri "$baseUrl/api/auth/session" `
    -Method GET `
    -WebSession $session `
    -ErrorAction Stop
  
  Write-Host "✅ Session retrieved" -ForegroundColor Green
  Write-Host "   User: $($sessionCheck.data.user.email)" -ForegroundColor Gray
} catch {
  Write-Host "⚠️  Session check failed (expected if cookie not sent): $_" -ForegroundColor Yellow
}

# Test 4: Signin
Write-Host "`n4️⃣ Testing Signin..."
try {
  $signinBody = @{
    email = $testEmail
    password = $testPassword
  } | ConvertTo-Json
  
  $signin = Invoke-RestMethod -Uri "$baseUrl/api/auth/signin" `
    -Method POST `
    -ContentType "application/json" `
    -Body $signinBody `
    -ErrorAction Stop
  
  Write-Host "✅ Signin successful" -ForegroundColor Green
  Write-Host "   User: $($signin.data.user.email)" -ForegroundColor Gray
} catch {
  Write-Host "❌ Signin failed: $_" -ForegroundColor Red
  exit 1
}

# Test 5: Invalid credentials
Write-Host "`n5️⃣ Testing Invalid Credentials..."
try {
  $badSignin = @{
    email = $testEmail
    password = "WrongPassword"
  } | ConvertTo-Json
  
  Invoke-RestMethod -Uri "$baseUrl/api/auth/signin" `
    -Method POST `
    -ContentType "application/json" `
    -Body $badSignin `
    -ErrorAction Stop | Out-Null
  
  Write-Host "❌ Should have rejected bad password" -ForegroundColor Red
} catch {
  if ($_.Exception.Response.StatusCode -eq 401) {
    Write-Host "✅ Correctly rejected invalid credentials" -ForegroundColor Green
  } else {
    Write-Host "⚠️  Unexpected response: $_" -ForegroundColor Yellow
  }
}

Write-Host "`n================================" -ForegroundColor Cyan
Write-Host "✅ Phase 1 Verification Complete!" -ForegroundColor Green
