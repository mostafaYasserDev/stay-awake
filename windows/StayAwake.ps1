[CmdletBinding()]
param(
    [ValidateSet('screen-auto', 'screen-off', 'screen-on', 'unchanged')]
    [string]$ScreenMode = 'screen-auto',

    [ValidateSet('always', 'timed', 'disable')]
    [string]$DurationMode = 'always',

    [ValidateRange(1, 10080)]
    [int]$DurationMinutes = 30,

    [switch]$PreventLidSleep,

    [ValidateSet('system', 'ar', 'en')]
    [string]$Language = 'system',

    [string]$FontFamily = 'IBM Plex Sans Arabic',

    [ValidateRange(9, 24)]
    [int]$FontSize = 14
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($DurationMode -eq 'disable') {
    $DurationMode = 'always'
}

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

public static class StayAwakeNative
{
    public const uint ES_CONTINUOUS = 0x80000000;
    public const uint ES_SYSTEM_REQUIRED = 0x00000001;
    public const uint ES_DISPLAY_REQUIRED = 0x00000002;

    public const uint WM_SYSCOMMAND = 0x0112;
    public const uint SC_MONITORPOWER = 0xF170;
    public const int MONITOR_OFF = 2;
    public const int HWND_BROADCAST = 0xFFFF;
    public const int STD_OUTPUT_HANDLE = -11;

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern uint SetThreadExecutionState(uint esFlags);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr SendMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern IntPtr GetStdHandle(int nStdHandle);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern bool GetCurrentConsoleFontEx(
        IntPtr hConsoleOutput, bool bMaximumWindow, ref CONSOLE_FONT_INFO_EX lpConsoleCurrentFontEx);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    public static extern bool SetCurrentConsoleFontEx(
        IntPtr hConsoleOutput, bool bMaximumWindow, ref CONSOLE_FONT_INFO_EX lpConsoleCurrentFontEx);

    public static void ScreenOff()
    {
        SendMessage(new IntPtr(HWND_BROADCAST), WM_SYSCOMMAND,
            new IntPtr(SC_MONITORPOWER), new IntPtr(MONITOR_OFF));
    }
}

[StructLayout(LayoutKind.Sequential)]
public struct COORD
{
    public short X;
    public short Y;
}

[StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
public struct CONSOLE_FONT_INFO_EX
{
    public uint cbSize;
    public uint nFont;
    public COORD dwFontSize;
    public int FontFamily;
    public int FontWeight;
    [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
    public string FaceName;
}
'@

function Get-PowerSettingIndex {
    param(
        [Parameter(Mandatory = $true)][string]$Subgroup,
        [Parameter(Mandatory = $true)][string]$Setting,
        [Parameter(Mandatory = $true)][ValidateSet('AC', 'DC')][string]$PowerMode
    )

    $query = & powercfg.exe /query SCHEME_CURRENT $Subgroup $Setting 2>$null
    if ($LASTEXITCODE -ne 0 -or $null -eq $query) {
        return $null
    }

    $label = if ($PowerMode -eq 'AC') {
        'Current AC Power Setting Index'
    } else {
        'Current DC Power Setting Index'
    }

    $match = $query | Select-String -Pattern ([Regex]::Escape($label) + ':\s*0x([0-9A-Fa-f]+)') |
        Select-Object -First 1

    if ($null -eq $match) {
        return $null
    }

    return [Convert]::ToInt32($match.Matches[0].Groups[1].Value, 16)
}

function Invoke-PowerCfg {
    param([Parameter(Mandatory = $true)][string[]]$Arguments)

    & powercfg.exe @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "powercfg failed: $($Arguments -join ' ')"
    }
}

function Get-EffectiveLanguage {
    if ($Language -eq 'ar' -or $Language -eq 'en') {
        return $Language
    }

    $culture = [System.Globalization.CultureInfo]::CurrentUICulture
    if ($culture.Name -like 'ar*') { return 'ar' }
    return 'en'
}

$effectiveLanguage = Get-EffectiveLanguage
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$messages = @{
    ar = @{
        start = 'ابق مستيقظاً / Stay awake. لا نوم؛ سياسة الشاشة شغالة. اضغط Ctrl+C للإلغاء.'
        screen_off = 'الشاشة مطفية'
        screen_on = 'الشاشة شغالة'
        unchanged = 'الشاشة بدون تغيير'
        auto = 'الشاشة عادية · تطفئ عند الإغلاق/الخمول'
        timed = 'مؤقت'
        always = 'دائم حتى الإلغاء'
    }
    en = @{
        start = 'Stay awake. No sleep; screen policy active. Press Ctrl+C to cancel.'
        screen_off = 'screen off'
        screen_on = 'screen on'
        unchanged = 'screen unchanged'
        auto = 'screen normal; off when idle/lid closed'
        timed = 'timed'
        always = 'always until cancelled'
    }
}

$strings = $messages[$effectiveLanguage]

# Optional console font + size. Save and restore original console font.
$consoleHandle = [IntPtr]::Zero
$originalConsoleFont = $null
$consoleFontChanged = $false

try {
    if (($FontFamily -ne 'system' -and -not [string]::IsNullOrWhiteSpace($FontFamily)) -or $FontSize -gt 0) {
        $consoleHandle = [StayAwakeNative]::GetStdHandle([StayAwakeNative]::STD_OUTPUT_HANDLE)
        if ($consoleHandle -ne [IntPtr]::Zero) {
            $originalConsoleFont = New-Object CONSOLE_FONT_INFO_EX
            $originalConsoleFont.cbSize = [Runtime.InteropServices.Marshal]::SizeOf($originalConsoleFont)

            if ([StayAwakeNative]::GetCurrentConsoleFontEx($consoleHandle, $false, [ref]$originalConsoleFont)) {
                $newConsoleFont = $originalConsoleFont
                $newConsoleFont.cbSize = $originalConsoleFont.cbSize

                if ($FontFamily -ne 'system' -and -not [string]::IsNullOrWhiteSpace($FontFamily)) {
                    $newConsoleFont.FaceName = $FontFamily
                }

                if ($FontSize -gt 0) {
                    $fontSizeY = New-Object COORD
                    $fontSizeY.X = $originalConsoleFont.dwFontSize.X
                    $fontSizeY.Y = [int16]$FontSize
                    $newConsoleFont.dwFontSize = $fontSizeY
                }

                if ([StayAwakeNative]::SetCurrentConsoleFontEx($consoleHandle, $false, [ref]$newConsoleFont)) {
                    $consoleFontChanged = $true
                }
            }
        }
    }
} catch {
    Write-Warning "Console font cannot be changed; continuing. $($_.Exception.Message)"
}

$originalAc = $null
$originalDc = $null
$lidChanged = $false
$executionStateSet = $false

$expiresAt = $null
if ($DurationMode -eq 'timed') {
    $expiresAt = [DateTime]::UtcNow.AddMinutes($DurationMinutes)
}

try {
    if ($PreventLidSleep) {
        $originalAc = Get-PowerSettingIndex -Subgroup SUB_BUTTONS -Setting LIDACTION -PowerMode AC
        $originalDc = Get-PowerSettingIndex -Subgroup SUB_BUTTONS -Setting LIDACTION -PowerMode DC

        if ($null -eq $originalAc -or $null -eq $originalDc) {
            throw 'Cannot read current LIDACTION settings. No lid setting was changed.'
        }

        Invoke-PowerCfg -Arguments @('/setacvalueindex', 'SCHEME_CURRENT', 'SUB_BUTTONS', 'LIDACTION', '0')
        Invoke-PowerCfg -Arguments @('/setdcvalueindex', 'SCHEME_CURRENT', 'SUB_BUTTONS', 'LIDACTION', '0')
        Invoke-PowerCfg -Arguments @('/setactive', 'SCHEME_CURRENT')
        $lidChanged = $true
    }

    $flags = [StayAwakeNative]::ES_CONTINUOUS -bor [StayAwakeNative]::ES_SYSTEM_REQUIRED
    if ($ScreenMode -eq 'screen-on') {
        $flags = $flags -bor [StayAwakeNative]::ES_DISPLAY_REQUIRED
    }

    [void][StayAwakeNative]::SetThreadExecutionState($flags)
    $executionStateSet = $true

    $screenText = $strings.auto
    if ($ScreenMode -eq 'screen-off') { $screenText = $strings.screen_off }
    if ($ScreenMode -eq 'screen-on') { $screenText = $strings.screen_on }
    if ($ScreenMode -eq 'unchanged') { $screenText = $strings.unchanged }

    $durationText = if ($DurationMode -eq 'timed') { $strings.timed } else { $strings.always }
    Write-Host "$($strings.start) $screenText · $durationText"

    if ($ScreenMode -eq 'screen-off') {
        [StayAwakeNative]::ScreenOff()
    }

    while ($true) {
        if ($DurationMode -eq 'timed' -and [DateTime]::UtcNow -ge $expiresAt) {
            break
        }

        $sleepSeconds = 5
        if ($DurationMode -eq 'timed') {
            $remainingSeconds = [int][Math]::Ceiling(($expiresAt - [DateTime]::UtcNow).TotalSeconds)
            if ($remainingSeconds -le 0) { break }
            $sleepSeconds = [Math]::Min(5, $remainingSeconds)
        }

        Start-Sleep -Seconds $sleepSeconds

        if ($ScreenMode -eq 'screen-off') {
            [StayAwakeNative]::ScreenOff()
        }
    }
} finally {
    if ($executionStateSet) {
        [void][StayAwakeNative]::SetThreadExecutionState([StayAwakeNative]::ES_CONTINUOUS)
    }

    if ($lidChanged) {
        try {
            Invoke-PowerCfg -Arguments @('/setacvalueindex', 'SCHEME_CURRENT', 'SUB_BUTTONS', 'LIDACTION', "$originalAc")
            Invoke-PowerCfg -Arguments @('/setdcvalueindex', 'SCHEME_CURRENT', 'SUB_BUTTONS', 'LIDACTION', "$originalDc")
            Invoke-PowerCfg -Arguments @('/setactive', 'SCHEME_CURRENT')
        } catch {
            Write-Warning "Cannot restore LIDACTION. Original AC=$originalAc DC=$originalDc. $($_.Exception.Message)"
        }
    }

    if ($consoleFontChanged -and $null -ne $originalConsoleFont) {
        try {
            [void][StayAwakeNative]::SetCurrentConsoleFontEx($consoleHandle, $false, [ref]$originalConsoleFont)
        } catch {
            Write-Warning "Cannot restore console font. $($_.Exception.Message)"
        }
    }
}
