param(
    [string]$BaseUrl = 'http://localhost:8080'
)

$ErrorActionPreference = 'Stop'

function Invoke-Json {
    param(
        [Parameter(Mandatory = $true)][string]$Method,
        [Parameter(Mandatory = $true)][string]$Uri,
        [object]$Body,
        [hashtable]$Headers = @{}
    )

    $params = @{
        Method  = $Method
        Uri     = $Uri
        Headers = $Headers
    }

    if ($null -ne $Body) {
        $params.ContentType = 'application/json; charset=utf-8'
        $params.Body = ($Body | ConvertTo-Json -Depth 10 -Compress)
    }

    Invoke-RestMethod @params
}

function Assert-True {
    param(
        [Parameter(Mandatory = $true)][bool]$Condition,
        [Parameter(Mandatory = $true)][string]$Message
    )

    if (-not $Condition) {
        throw $Message
    }

    Write-Host "[OK] $Message"
}

$timestamp = Get-Date -Format 'yyyyMMddHHmmss'
$username = "user_$timestamp"
$email = "$username@example.com"
$password = 'secret123'

$anonBlocked = $false
try {
    Invoke-WebRequest `
        -UseBasicParsing `
        -Method POST `
        -Uri "$BaseUrl/api/games" `
        -ContentType 'application/json' `
        -Body '{"title":"x","price":1,"stockQuantity":1}' | Out-Null
} catch {
    if ($_.Exception.Response.StatusCode.value__ -in 401, 403) {
        $anonBlocked = $true
    }
}
Assert-True $anonBlocked 'Anonymous create is blocked'

$registered = Invoke-Json 'POST' "$BaseUrl/api/auth/register" @{
    username = $username
    email    = $email
    password = $password
}
Assert-True ($registered.role -eq 'USER') 'Registration returns USER role'
Assert-True (-not [string]::IsNullOrWhiteSpace($registered.token)) 'Registration returns JWT token'

$userHeaders = @{
    Authorization = "Bearer $($registered.token)"
}

$userBlocked = $false
try {
    Invoke-Json 'POST' "$BaseUrl/api/games" @{
        title         = 'User Should Not Create'
        description   = 'forbidden'
        price         = 10
        genre         = 'Test'
        releaseYear   = 2025
        stockQuantity = 1
    } $userHeaders | Out-Null
} catch {
    if ($_.Exception.Response.StatusCode.value__ -in 401, 403) {
        $userBlocked = $true
    }
}
Assert-True $userBlocked 'USER role cannot create games'

$admin = Invoke-Json 'POST' "$BaseUrl/api/auth/login" @{
    username = 'admin'
    password = 'admin123'
}
Assert-True ($admin.role -eq 'ADMIN') 'Admin login returns ADMIN role'
Assert-True (-not [string]::IsNullOrWhiteSpace($admin.token)) 'Admin login returns JWT token'

$adminHeaders = @{
    Authorization = "Bearer $($admin.token)"
}

$created = Invoke-Json 'POST' "$BaseUrl/api/games" @{
    title         = "Game $timestamp"
    description   = 'demo'
    price         = 1999.99
    genre         = 'Action'
    releaseYear   = 2024
    stockQuantity = 7
} $adminHeaders
Assert-True ($null -ne $created.id) 'ADMIN can create a game'

$fetched = Invoke-Json 'GET' "$BaseUrl/api/games/$($created.id)" $null @{}
Assert-True ($fetched.id -eq $created.id) 'Created game is readable'

$updated = Invoke-Json 'PUT' "$BaseUrl/api/games/$($created.id)" @{
    title         = "Game $timestamp Updated"
    description   = 'updated'
    price         = 1499.50
    genre         = 'RPG'
    releaseYear   = 2026
    stockQuantity = 11
} $adminHeaders
Assert-True ($updated.title -eq "Game $timestamp Updated") 'ADMIN can update a game'

Invoke-WebRequest `
    -UseBasicParsing `
    -Method DELETE `
    -Uri "$BaseUrl/api/games/$($created.id)" `
    -Headers $adminHeaders | Out-Null

$deleteWorked = $false
try {
    Invoke-WebRequest -UseBasicParsing -Method GET -Uri "$BaseUrl/api/games/$($created.id)" | Out-Null
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 400) {
        $deleteWorked = $true
    }
}
Assert-True $deleteWorked 'ADMIN can delete a game'

$swaggerStatus = (Invoke-WebRequest -UseBasicParsing "$BaseUrl/swagger-ui.html").StatusCode
$docsStatus = (Invoke-WebRequest -UseBasicParsing "$BaseUrl/v3/api-docs").StatusCode
Assert-True ($swaggerStatus -eq 200) 'Swagger UI is available'
Assert-True ($docsStatus -eq 200) 'OpenAPI docs are available'

Write-Host ''
Write-Host 'All requirement checks passed.'
