# Git push script - use with GitHub Personal Access Token
# To run: .\git-push.ps1 -Token "your_github_token"

param(
    [string]$Token = ""
)

if (-not $Token) {
    Write-Error "Please provide GitHub Personal Access Token: .\git-push.ps1 -Token 'ghp_xxxx'"
    exit 1
}

# Configure git to use the token
$remoteUrl = "https://stilla1ex:${Token}@github.com/stilla1ex/chartflow.git"
git remote set-url origin $remoteUrl

# Push
git push -u origin main

# Restore URL without token
git remote set-url origin https://github.com/stilla1ex/chartflow.git
