#!/usr/bin/env bash
set -euo pipefail

#
# LUMINOUS OS — AOSP 15 Build Runner
# Usage:
#   ./build_luminous.sh <AOSP_ROOT> [lunch_target] [make_goal]
# Examples:
#   ./build_luminous.sh ~/aosp15 luminous_gsi_arm64-ap3a-userdebug systemimage
#   ./build_luminous.sh ~/aosp15 luminous_x86_64-ap3a-userdebug
#

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <AOSP_ROOT> [lunch_target] [make_goal]"
  exit 1
fi

if [[ ! -d "$1" ]]; then
  echo "ERROR: AOSP_ROOT directory does not exist: $1"
  exit 1
fi

AOSP_ROOT="$(cd "$1" && pwd)"
TARGET="${2:-luminous_gsi_arm64-ap3a-userdebug}"
GOAL="${3:-}"
JOBS="$(nproc 2>/dev/null || echo 8)"

if [[ ! -f "${AOSP_ROOT}/build/envsetup.sh" ]]; then
  echo "ERROR: ${AOSP_ROOT}/build/envsetup.sh not found."
  exit 1
fi

if [[ ! -e "${AOSP_ROOT}/vendor/luminous/Android.bp" ]]; then
  echo "ERROR: ${AOSP_ROOT}/vendor/luminous is not linked. Run integrate_aosp.sh first."
  exit 1
fi

if [[ ! -e "${AOSP_ROOT}/device/luminous/luminous_generic/AndroidProducts.mk" ]]; then
  echo "ERROR: ${AOSP_ROOT}/device/luminous/luminous_generic is not linked. Run integrate_aosp.sh first."
  exit 1
fi

PREBUILT_APK="${AOSP_ROOT}/vendor/luminous/apps/LuminousSystemShell/prebuilt/LuminousOS.apk"
if [[ ! -f "${PREBUILT_APK}" ]]; then
  echo "ERROR: Missing ${PREBUILT_APK}."
  echo "Build :app:assembleAospSystemRelease in /android and run integrate_aosp.sh --apk <path> or --build-apk."
  exit 1
fi

cd "${AOSP_ROOT}"
set +u
source build/envsetup.sh
if ! lunch "${TARGET}"; then
  echo "ERROR: lunch '${TARGET}' failed. Check your AOSP 15 release config suffix (e.g., ap3a, ap4a, or trunk_staging)."
  exit 1
fi
set -u

if [[ -n "${GOAL}" ]]; then
  m -j"${JOBS}" "${GOAL}"
else
  m -j"${JOBS}"
fi
