[CmdletBinding()]
param(
    [switch]$PreventLidSleep
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

public static class StayAwakeNative
{
    public const uint ES_CONTINUOUS = 0x80000000;
    public const uint ES_SYSTEM_REQUIRED = 0x00000001;

    public const uint WM_SYSCOMMAND = 0x0112;
    public const uint SC_MONITORPOWER = 0xF170;
    public const int MONITOR_OFF = 2;
    public const int HWND_BROADCAST = 0xFFFF;

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern uint SetThreadExecutionState(uint esFlags);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern IntPtr SendMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);

    public static void ScreenOff()
    {
        SendMessage(new IntPtr(HWND_BROADCAST), WM_SYSCOMMAND,
            new IntPtr(SC_MONITORPOWER), new IntPtr(MONITOR_OFF));
    }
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

$originalAc = $null
$originalDc = $null
$lidChanged = $false
$executionStateSet = $false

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
    [void][StayAwakeNative]::SetThreadExecutionState($flags)
    $executionStateSet = $true

    [StayAwakeNative]::ScreenOff()
    Write-Host 'ابق مستيقظاً / Stay awake. Screen off; system sleep inhibited. Press Ctrl+C to cancel.'

    while ($true) {
        Start-Sleep -Seconds 5
        [StayAwakeNative]::ScreenOff()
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
}
