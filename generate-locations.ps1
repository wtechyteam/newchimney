$template = [System.IO.File]::ReadAllText("$PSScriptRoot\fairburn.html", [System.Text.Encoding]::UTF8)

$locations = @(
    @{ Name = 'Carroll'; Slug = 'carroll' },
    @{ Name = 'Coweta'; Slug = 'coweta' },
    @{ Name = 'Fayette'; Slug = 'fayette' },
    @{ Name = 'Meriwether'; Slug = 'meriwether' },
    @{ Name = 'Pike'; Slug = 'pike' }
)

$navItems = @(
    @{ Slug = 'newnan'; Label = 'Newnan' },
    @{ Slug = 'tyrone'; Label = 'Tyrone' },
    @{ Slug = 'peachtree-city'; Label = 'Peachtree City' },
    @{ Slug = 'carroll'; Label = 'Carroll' },
    @{ Slug = 'coweta'; Label = 'Coweta' },
    @{ Slug = 'fayette'; Label = 'Fayette' },
    @{ Slug = 'meriwether'; Label = 'Meriwether' },
    @{ Slug = 'pike'; Label = 'Pike' },
    @{ Slug = 'griffin'; Label = 'Griffin' },
    @{ Slug = 'fairburn'; Label = 'Fairburn' },
    @{ Slug = 'atlanta'; Label = 'Atlanta' }
)

function Get-DropdownNav([string]$activeSlug) {
    $lines = foreach ($item in $navItems) {
        $cls = if ($item.Slug -eq $activeSlug) { 'dropdown-item active' } else { 'dropdown-item' }
        "                            <a href=`"$($item.Slug).html`" class=`"$cls`">Chimney Services in $($item.Label)</a>"
    }
    return ($lines -join "`n")
}

$navPattern = '(?s)                        <div class="dropdown-menu">\r?\n                            <a href="newnan\.html".*?                            <a href="atlanta\.html" class="dropdown-item(?: active)?">Chimney Services in Atlanta</a>\r?\n                        </div>'

foreach ($loc in $locations) {
    $content = $template
    $newNav = "                        <div class=`"dropdown-menu`">`n$(Get-DropdownNav $loc.Slug)`n                        </div>"
    $content = [regex]::Replace($content, $navPattern, $newNav, 1)
    $content = $content.Replace('Fairburn', $loc.Name)
    $content = $content.Replace('FAIRBURN', $loc.Name.ToUpper())
    $content = $content.Replace('https://customchimneycaps.net/fairburn', "https://customchimneycaps.net/$($loc.Slug)")
    # Global "Fairburn" -> county name also changed the Fairburn nav label; restore it.
    $badFairburnNav = "<a href=`"fairburn.html`" class=`"dropdown-item`">Chimney Services in $($loc.Name)</a>"
    $goodFairburnNav = "<a href=`"fairburn.html`" class=`"dropdown-item`">Chimney Services in Fairburn</a>"
    $content = $content.Replace($badFairburnNav, $goodFairburnNav)
    $outPath = Join-Path $PSScriptRoot "$($loc.Slug).html"
    [System.IO.File]::WriteAllText($outPath, $content, [System.Text.UTF8Encoding]::new($false))
    Write-Host "Wrote $($loc.Slug).html"
}
