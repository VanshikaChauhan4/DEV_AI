param([string]$Url = "http://localhost:8080/api/tools/secrets", [int]$Requests = 10)
$ErrorActionPreference = "Stop"
$payload = @{ input = "password=YOUR_PASSWORD_HERE`napi_key=YOUR_API_KEY_HERE`nconst token = process.env.API_TOKEN;" } | ConvertTo-Json -Compress
$durations = @()
Write-Host "Benchmarking $Url with $Requests sequential requests..."
for ($i = 1; $i -le $Requests; $i++) {
 $seconds = & curl.exe -sS -o NUL -w "%{time_total}" -H "Content-Type: application/json" --data-binary $payload $Url
 if ($LASTEXITCODE -ne 0) { throw "curl failed on request $i. Is the backend running?" }
 $durations += ([double]::Parse($seconds, [Globalization.CultureInfo]::InvariantCulture) * 1000)
}
$average = ($durations | Measure-Object -Average).Average
$sorted = $durations | Sort-Object
$p95Index = [Math]::Max(0, [Math]::Ceiling(0.95 * $sorted.Count) - 1)
$mid = [Math]::Floor($sorted.Count / 2)
$median = if ($sorted.Count % 2 -eq 0) { ($sorted[$mid - 1] + $sorted[$mid]) / 2 } else { $sorted[$mid] }
[pscustomobject]@{ Requests=$Requests; AverageMs=[Math]::Round($average,2); MedianMs=[Math]::Round($median,2); P95Ms=[Math]::Round($sorted[$p95Index],2); MinMs=[Math]::Round($sorted[0],2); MaxMs=[Math]::Round($sorted[-1],2) } | Format-List