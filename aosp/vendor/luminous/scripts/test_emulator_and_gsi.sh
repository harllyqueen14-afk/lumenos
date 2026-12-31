#!/usr/bin/env bash
set -euo pipefail

#
# LUMINOUS OS — Emulator & Real-Device Verification Helper
# Usage:
#   ./test_emulator_and_gsi.sh emulator
#   ./test_emulator_and_gsi.sh verify-adb
#   ./test_emulator_and_gsi.sh flash-gsi [/path/to/system.img]
#

MODE="${1:-verify-adb}"

case "${MODE}" in
  emulator)
    if ! command -v emulator >/dev/null 2>&1; then
      echo "ERROR: 'emulator' not found in PATH. Source build/envsetup.sh and run lunch luminous_x86_64-... first."
      exit 1
    fi
    echo "Launching AOSP x86_64 emulator with LUMINOUS OS..."
    emulator -writable-system -gpu host -no-snapshot-load
    ;;
  verify-adb)
    echo "=== LUMINOUS OS Runtime Verification via ADB ==="
    adb wait-for-device
    echo "[Provisioning Status]"
    adb shell settings get global device_provisioned
    adb shell settings get secure user_setup_complete
    echo "[Default HOME Role]"
    adb shell cmd role get-role-holders android.app.role.HOME
    echo "[Installed LUMINOUS Packages]"
    adb shell pm list packages -f | grep -iE "liquidos|luminous" || true
    echo "[Active RRO Overlays]"
    adb shell cmd overlay list | grep -i "luminous" || true
    ;;
  flash-gsi)
    DEFAULT_IMG="${ANDROID_PRODUCT_OUT:-out/target/product/luminous_generic}/system.img"
    IMG="${2:-${DEFAULT_IMG}}"
    if [[ ! -f "${IMG}" ]]; then
      echo "ERROR: GSI image not found at ${IMG}"
      echo "Pass explicit path: $0 flash-gsi /path/to/aosp15/out/target/product/luminous_generic/system.img"
      exit 1
    fi
    echo "Flashing Treble GSI system.img (requires unlocked bootloader & fastbootd)..."
    adb reboot fastboot || true
    fastboot flash system "${IMG}"
    fastboot -w
    fastboot reboot
    ;;
  *)
    echo "Usage: $0 [emulator | verify-adb | flash-gsi <path/to/system.img>]"
    exit 1
    ;;
esac
