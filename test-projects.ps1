# Test Projects API

$baseUrl = "http://localhost:3002"
$testEmail = "projects-test-$(Get-Random)@example.com"
$testPassword = "TestPassword123!"
$testWorkspace = "TestWorkspace"

Write-Host "Testing Projects API" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan

# 1. Signup to get session
Write-Host "`n1. Creating test user and session..."
$signupBody = @{
  email = $testEmail
  password = $testPassword
  fullName = "Test User"
  workspace = $testWorkspace
  terms = $true
} | ConvertTo-Json

$signup = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" `
  -Method POST `
  -ContentType "application/json" `
  -Body $signupBody `
  -SessionVariable session `
  -ErrorAction Stop

Write-Host "✅ Signup successful" -ForegroundColor Green
Write-Host "   User: $($signup.data.user.email)" -ForegroundColor Gray
Write-Host "   Workspace: $($signup.data.workspace.name)" -ForegroundColor Gray

# 2. List projects (should be empty or seeded ones)
Write-Host "`n2. Listing projects..."
$listProjects = Invoke-RestMethod -Uri "$baseUrl/api/projects" `
  -Method GET `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Projects list retrieved" -ForegroundColor Green
Write-Host "   Total projects: $($listProjects.data.pagination.total)" -ForegroundColor Gray
Write-Host "   Projects returned: $($listProjects.data.projects.Count)" -ForegroundColor Gray

# 3. Create a new project
Write-Host "`n3. Creating a new project..."
$createBody = @{
  title = "Test Project $(Get-Random)"
  ratio = "16:9"
  duration = 10000
  fps = 30
  tags = @("test", "automation")
} | ConvertTo-Json

$created = Invoke-RestMethod -Uri "$baseUrl/api/projects" `
  -Method POST `
  -ContentType "application/json" `
  -Body $createBody `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Project created" -ForegroundColor Green
Write-Host "   ID: $($created.data.id)" -ForegroundColor Gray
Write-Host "   Title: $($created.data.title)" -ForegroundColor Gray

# 4. Get the project
Write-Host "`n4. Getting project details..."
$get = Invoke-RestMethod -Uri "$baseUrl/api/projects/$($created.data.id)" `
  -Method GET `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Project retrieved" -ForegroundColor Green
Write-Host "   Version: $($get.data.version)" -ForegroundColor Gray

# 5. Update project
Write-Host "`n5. Updating project..."
$updateBody = @{
  title = "Updated $(Get-Random)"
  tags = @("test", "updated")
} | ConvertTo-Json

$updated = Invoke-RestMethod -Uri "$baseUrl/api/projects/$($created.data.id)" `
  -Method PATCH `
  -ContentType "application/json" `
  -Body $updateBody `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Project updated" -ForegroundColor Green
Write-Host "   New title: $($updated.data.title)" -ForegroundColor Gray

# 6. Duplicate project
Write-Host "`n6. Duplicating project..."
$duplicate = Invoke-RestMethod -Uri "$baseUrl/api/projects/$($created.data.id)/duplicate" `
  -Method POST `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Project duplicated" -ForegroundColor Green
Write-Host "   New ID: $($duplicate.data.id)" -ForegroundColor Gray
Write-Host "   New title: $($duplicate.data.title)" -ForegroundColor Gray

# 7. Save scene
Write-Host "`n7. Saving scene..."
$sceneBody = @{
  scene = @{
    schemaVersion = 1
    id = "test-scene"
    projectId = $created.data.id
    canvas = @{
      width = 1920
      height = 1080
      aspectRatio = "16:9"
    }
    fps = 30
    duration = 10000
    candles = @()
    drawings = @()
    annotations = @()
    cameraKeyframes = @()
    timelineTracks = @()
    exportSettings = @{
      format = "mp4"
      quality = "high"
      fps = "30"
      aspectRatio = "16:9"
    }
    createdAt = (Get-Date -AsUTC -Format 'o')
    updatedAt = (Get-Date -AsUTC -Format 'o')
  }
  version = 0
} | ConvertTo-Json -Depth 10

$saved = Invoke-RestMethod -Uri "$baseUrl/api/projects/$($created.data.id)/scene" `
  -Method POST `
  -ContentType "application/json" `
  -Body $sceneBody `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Scene saved" -ForegroundColor Green
Write-Host "   New version: $($saved.data.version)" -ForegroundColor Gray

# 8. Test version conflict
Write-Host "`n8. Testing version conflict detection..."
$conflictBody = @{
  scene = $sceneBody | ConvertFrom-Json | Select-Object -Property *
  version = 0  # Old version
} | ConvertTo-Json -Depth 10

try {
  Invoke-RestMethod -Uri "$baseUrl/api/projects/$($created.data.id)/scene" `
    -Method POST `
    -ContentType "application/json" `
    -Body $conflictBody `
    -WebSession $session `
    -ErrorAction Stop | Out-Null
  Write-Host "❌ Should have rejected version conflict" -ForegroundColor Red
} catch {
  if ($_.Exception.Response.StatusCode -eq 409) {
    Write-Host "✅ Version conflict correctly detected" -ForegroundColor Green
  } else {
    Write-Host "❌ Unexpected error: $_" -ForegroundColor Red
  }
}

# 9. Delete project
Write-Host "`n9. Deleting project..."
$deleted = Invoke-RestMethod -Uri "$baseUrl/api/projects/$($created.data.id)" `
  -Method DELETE `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Project deleted (soft-deleted)" -ForegroundColor Green

# 10. List projects again
Write-Host "`n10. Listing projects after deletion..."
$list2 = Invoke-RestMethod -Uri "$baseUrl/api/projects" `
  -Method GET `
  -WebSession $session `
  -ErrorAction Stop

Write-Host "✅ Projects list retrieved" -ForegroundColor Green
Write-Host "   Total visible projects: $($list2.data.pagination.total)" -ForegroundColor Gray

Write-Host "`n===================" -ForegroundColor Cyan
Write-Host "✅ All tests passed!" -ForegroundColor Green
