#!/usr/bin/env bash
set -euo pipefail

#
# LUMINOUS OS — Android 15 frameworks/base SystemUI Inspection & Patch Helper
# Usage:
#   ./apply_patches.sh <AOSP_ROOT> [--check | --apply]
#
# Checks whether SystemUI in <AOSP_ROOT>/frameworks/base/packages/SystemUI already
# references LuminousSystemUISupport, and applies any site-local *.patch files placed
# in vendor/luminous/patches/frameworks_base/ after rebasing against your AOSP tag.
#

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PATCH_DIR="${SCRIPT_DIR}/../patches/frameworks_base"

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <AOSP_ROOT> [--check | --apply]"
  exit 1
fi

if [[ ! -d "$1" ]]; then
  echo "ERROR: AOSP_ROOT directory does not exist: $1"
  exit 1
fi

AOSP_ROOT="$(cd "$1" && pwd)"
MODE="${2:---check}"
FB_DIR="${AOSP_ROOT}/frameworks/base"
SYSUI_BP="${FB_DIR}/packages/SystemUI/Android.bp"

if [[ "${MODE}" != "--check" && "${MODE}" != "--apply" ]]; then
  echo "ERROR: Unknown mode '${MODE}'. Use --check or --apply."
  exit 1
fi

if [[ ! -f "${SYSUI_BP}" ]]; then
  echo "ERROR: ${SYSUI_BP} not found. Sync Android 15 frameworks/base first."
  exit 1
fi

if grep -q "LuminousSystemUISupport" "${SYSUI_BP}"; then
  echo "PASS: LuminousSystemUISupport is already referenced in packages/SystemUI/Android.bp."
else
  echo "INFO: LuminousSystemUISupport is NOT yet wired into ${SYSUI_BP}."
  echo "      Add \"//vendor/luminous/patches/systemui_src:LuminousSystemUISupport\" to SystemUI static_libs"
  echo "      and hook Shade/CentralSurfaces after inspecting your synced android-15.0.0_r* classes."
fi

if [[ -d "${PATCH_DIR}" ]]; then
  shopt -s nullglob
  PATCHES=("${PATCH_DIR}"/*.patch)
  if [[ ${#PATCHES[@]} -gt 0 ]]; then
    FAILED=0
    for patch in "${PATCHES[@]}"; do
      name="$(basename "${patch}")"
      if [[ "${MODE}" == "--apply" ]]; then
        if ! git -C "${FB_DIR}" apply --3way "${patch}"; then
          echo "FAIL: Could not apply ${name} cleanly."
          FAILED=1
        else
          echo "PASS: Applied ${name}"
        fi
      else
        if ! git -C "${FB_DIR}" apply --check "${patch}"; then
          echo "FAIL: ${name} does not apply cleanly on this revision."
          FAILED=1
        else
          echo "PASS: ${name} applies cleanly."
        fi
      fi
    done
    exit "${FAILED}"
  fi
fi

echo "No external .patch files present in ${PATCH_DIR}; SystemUI source wiring remains manual per patches/README.md."
