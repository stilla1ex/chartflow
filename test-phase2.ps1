# Phase 2 Verification Test

$baseUrl = "http://localhost:3002"
$testEmail = "phase2-test-$(Get-Random)@example.com"
$testPassword = "TestPassword123!"

Write-Host "🧪 Phase 2 Verification Tests" -ForegroundColor Cyan
Write-Host "==============================" -ForegroundColor Cyan

# 1. Signup
Write-Host "`n1️⃣ Creating test user..."
try {
  $signupBody = @{
    email = $testEmail
    password = $testPassword
    fullName = "Test User"
    workspace = "Phase2Test"
    terms = $true
  } | ConvertTo-Json

  $signup = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" `
    -Method POST `
    -ContentType "application/json" `
    -Body $signupBody `
    -SessionVariable session `
    -ErrorAction Stop

  Write-Host "✅ User created: $($signup.data.user.email)" -ForegroundColor Green
} catch {
  Write-Host "❌ Signup failed: $_" -ForegroundColor Red
  exit 1
}

# 2. List projects (empty)
Write-Host "`n2️⃣ Listing projects (should be empty)..."
try {
  $list1 = Invoke-RestMethod -Uri "$baseUrl/api/projects" `
    -Method GET `
    -WebSession $session `
    -ErrorAction Stop

  Write-Host "✅ Projects list retrieved" -ForegroundColor Green
  Write-Host "   Total: $($list1.data.pagination.total)" -ForegroundColor Gray
} catch {
  Write-Host "❌ List projects failed: $_" -ForegroundColor Red
  exit 1
}

# 3. Create a project
Write-Host "`n3️⃣ Creating a project..."
try {
  $createBody = @{
    title = "Test Project"
    ratio = "16:9"
    duration = 10000
    fps = 30
    tags = @("test", "phase2")
  } | ConvertTo-Json

  $created = Invoke-RestMethod -Uri "$baseUrl/api/projects" `
    -Method POST `
    -ContentType "application/json" `
    -Body $createBody `
    -WebSession $session `
    -ErrorAction Stop

  $projectId = $created.data.id
  Write-Host "✅ Project created: $($created.data.title)" -ForegroundColor Green
  Write-Host "   ID: $projectId" -ForegroundColor Gray
  Write-Host "   Version: $($created.data.version)" -ForegroundColor Gray
} catch {
  Write-Host "❌ Create project failed: $_" -ForegroundColor Red
  exit 1
}

# 4. Get project
Write-Host "`n4️⃣ Getting project..."
try {
  $get = Invoke-RestMethod -Uri "$baseUrl/api/projects/$projectId" `
    -Method GET `
    -WebSession $session `
    -ErrorAction Stop

  Write-Host "✅ Project retrieved" -ForegroundColor Green
  Write-Host "   Title: $($get.data.title)" -ForegroundColor Gray
  Write-Host "   Ratio: $($get.data.ratio)" -ForegroundColor Gray
} catch {
  Write-Host "❌ Get project failed: $_" -ForegroundColor Red
  exit 1
}

# 5. Update project
Write-Host "`n5️⃣ Updating project..."
try {
  $updateBody = @{
    title = "Updated Project"
    tags = @("test", "updated")
  } | ConvertTo-Json

  $updated = Invoke-RestMethod -Uri "$baseUrl/api/projects/$projectId" `
    -Method PATCH `
    -ContentType "application/json" `
    -Body $updateBody `
    -WebSession $session `
    -ErrorAction Stop

  Write-Host "✅ Project updated" -ForegroundColor Green
  Write-Host "   New title: $($updated.data.title)" -ForegroundColor Gray
} catch {
  Write-Host "❌ Update project failed: $_" -ForegroundColor Red
  exit 1
}

# 6. Duplicate project
Write-Host "`n6️⃣ Duplicating project..."
try {
  $duplicate = Invoke-RestMethod -Uri "$baseUrl/api/projects/$projectId/duplicate" `
    -Method POST `
    -WebSession $session `
    -ErrorAction Stop

  Write-Host "✅ Project duplicated" -ForegroundColor Green
  Write-Host "   New ID: $($duplicate.data.id)" -ForegroundColor Gray
  Write-Host "   Title: $($duplicate.data.title)" -ForegroundColor Gray
} catch {
  Write-Host "❌ Duplicate failed: $_" -ForegroundColor Red
  exit 1
}

# 7. List projects (should now have 2)
Write-Host "`n7️⃣ Listing projects again..."
try {
  $list2 = Invoke-RestMethod -Uri "$baseUrl/api/projects" `
    -Method GET `
    -WebSession $session `
    -ErrorAction Stop

  Write-Host "✅ Projects listed" -ForegroundColor Green
  Write-Host "   Total: $($list2.data.pagination.total)" -ForegroundColor Gray
} catch {
  Write-Host "❌ List projects failed: $_" -ForegroundColor Red
  exit 1
}

# 8. Delete project
Write-Host "`n8️⃣ Deleting project..."
try {
  $deleted = Invoke-RestMethod -Uri "$baseUrl/api/projects/$projectId" `
    -Method DELETE `
    -WebSession $session `
    -ErrorAction Stop

  Write-Host "✅ Project deleted" -ForegroundColor Green
} catch {
  Write-Host "❌ Delete failed: $_" -ForegroundColor Red
  exit 1
}

# 9. List projects (should now have 1)
Write-Host "`n9️⃣ Listing projects after deletion..."
try {
  $list3 = Invoke-RestMethod -Uri "$baseUrl/api/projects" `
    -Method GET `
    -WebSession $session `
    -ErrorAction Stop

  Write-Host "✅ Projects listed" -ForegroundColor Green
  Write-Host "   Total: $($list3.data.pagination.total)" -ForegroundColor Gray
} catch {
  Write-Host "❌ List projects failed: $_" -ForegroundColor Red
  exit 1
}

Write-Host "`n==============================" -ForegroundColor Cyan
Write-Host "✅ Phase 2 Backend Tests Complete!" -ForegroundColor Green
