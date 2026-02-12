# Script untuk menambahkan API scripts ke semua HTML pages
$pages = @(
    "c:\Users\Ayyub\Documents\KP Webcare\Manajemen Project\tampilan html\pages\admin\projects.html",
    "c:\Users\Ayyub\Documents\KP Webcare\Manajemen Project\tampilan html\pages\admin\project-detail.html",
    "c:\Users\Ayyub\Documents\KP Webcare\Manajemen Project\tampilan html\pages\admin\tasks.html",
    "c:\Users\Ayyub\Documents\KP Webcare\Manajemen Project\tampilan html\pages\admin\task-detail.html",
    "c:\Users\Ayyub\Documents\KP Webcare\Manajemen Project\tampilan html\pages\admin\bugs.html",
    "c:\Users\Ayyub\Documents\KP Webcare\Manajemen Project\tampilan html\pages\admin\activity.html",
    "c:\Users\Ayyub\Documents\KP Webcare\Manajemen Project\tampilan html\pages\admin\members.html"
)

$apiScripts = @"
    <script src="../../assets/js/api-config.js"></script>
    <script src="../../assets/js/api-service.js"></script>
"@

foreach ($page in $pages) {
    if (Test-Path $page) {
        $content = Get-Content $page -Raw
        
        # Check if API scripts already exist
        if ($content -notmatch "api-config\.js") {
            # Find the position before i18n.js or main.js
            if ($content -match '(\s+)<script src=".*?i18n\.js">') {
                $content = $content -replace '(\s+)<script src=".*?i18n\.js">', "$apiScripts`r`n`$1<script src=`"../../assets/js/i18n.js`">"
            }
            elseif ($content -match '(\s+)<script src=".*?main\.js">') {
                $content = $content -replace '(\s+)<script src=".*?main\.js">', "$apiScripts`r`n`$1<script src=`"../../assets/js/main.js`">"
            }
            
            Set-Content $page -Value $content -NoNewline
            Write-Host "✓ Added API scripts to: $page"
        }
        else {
            Write-Host "○ API scripts already exist in: $page"
        }
    }
}

Write-Host "`nDone! API scripts added to all pages."
