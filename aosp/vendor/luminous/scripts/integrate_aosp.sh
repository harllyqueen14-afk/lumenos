#!/usr/bin/env bash
set -euo pipefail

#
# LUMINOUS OS — Android 15 AOSP Tree Integration Script
# Usage:
#   ./integrate_aosp.sh <AOSP_ROOT> [--build-apk | --apk /path/to/LuminousOS.apk] [--copy]
#

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../../../.." && pwd)"
AOSP_SRC_DIR="${REPO_ROOT}/aosp"

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <AOSP_ROOT> [--build-apk | --apk <path/to/apk>] [--copy]"
  exit 1
fi

if [[ ! -d "$1" ]]; then
  echo "ERROR: AOSP_ROOT directory does not exist: $1"
  exit 1
fi

AOSP_ROOT="$(cd "$1" && pwd)"
shift

BUILD_APK=false
IMPORT_APK_PATH=""
USE_COPY=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --build-apk)
      BUILD_APK=true
      shift
      ;;
    --apk)
      if [[ $# -lt 2 ]]; then
        echo "ERROR: --apk requires a file path argument."
        exit 1
      fi
      IMPORT_APK_PATH="$2"
      shift 2
      ;;
    --copy)
      USE_COPY=true
      shift
      ;;
    *)
      echo "Unknown option: $1"
      exit 1
      ;;
  esac
done

echo "[1/4] Checking AOSP 15 workspace at: ${AOSP_ROOT}"
if [[ ! -f "${AOSP_ROOT}/build/envsetup.sh" ]]; then
  echo "ERROR: ${AOSP_ROOT}/build/envsetup.sh not found. Sync Android 15 AOSP first."
  exit 1
fi

PREBUILT_DIR="${AOSP_SRC_DIR}/vendor/luminous/apps/LuminousSystemShell/prebuilt"
PREBUILT_APK="${PREBUILT_DIR}/LuminousOS.apk"

if [[ -n "${IMPORT_APK_PATH}" ]]; then
  if [[ ! -f "${IMPORT_APK_PATH}" ]]; then
    echo "ERROR: Specified APK does not exist: ${IMPORT_APK_PATH}"
    exit 1
  fi
  mkdir -p "${PREBUILT_DIR}"
  cp "${IMPORT_APK_PATH}" "${PREBUILT_APK}"
  echo "[2/4] Imported prebuilt APK -> ${PREBUILT_APK}"
elif [[ "${BUILD_APK}" == true ]]; then
  echo "[2/4] Building LuminousSystemShell (aospSystem release APK) via Gradle..."
  if [[ -x "${REPO_ROOT}/android/gradlew" ]]; then
    (cd "${REPO_ROOT}/android" && ./gradlew :app:assembleAospSystemRelease)
  elif command -v gradle >/dev/null 2>&1; then
    (cd "${REPO_ROOT}/android" && gradle :app:assembleAospSystemRelease)
  else
    echo "ERROR: Neither android/gradlew nor system 'gradle' was found."
    echo "Build :app:assembleAospSystemRelease in Android Studio, then pass --apk <path/to/app-aospSystem-release-unsigned.apk>."
    exit 1
  fi

  APK_UNSIGNED="${REPO_ROOT}/android/app/build/outputs/apk/aospSystem/release/app-aospSystem-release-unsigned.apk"
  APK_SIGNED="${REPO_ROOT}/android/app/build/outputs/apk/aospSystem/release/app-aospSystem-release.apk"
  mkdir -p "${PREBUILT_DIR}"

  if [[ -f "${APK_UNSIGNED}" ]]; then
    cp "${APK_UNSIGNED}" "${PREBUILT_APK}"
  elif [[ -f "${APK_SIGNED}" ]]; then
    cp "${APK_SIGNED}" "${PREBUILT_APK}"
  else
    echo "ERROR: Built aospSystem APK not found under ${REPO_ROOT}/android/app/build/outputs/apk/aospSystem/release/."
    exit 1
  fi
  echo "Copied APK -> ${PREBUILT_APK}"
else
  echo "[2/4] Skipping APK build/import."
  if [[ ! -f "${PREBUILT_APK}" ]]; then
    echo "WARN: ${PREBUILT_APK} does not exist yet. Soong build requires --build-apk or --apk <path> before compiling."
  fi
fi

echo "[3/4] Ensuring LUMINOUS bootanimation.zip exists..."
if [[ ! -f "${AOSP_SRC_DIR}/vendor/luminous/bootanimation/bootanimation.zip" ]]; then
  python3 "${AOSP_SRC_DIR}/vendor/luminous/bootanimation/generate_bootanimation.py"
fi

echo "[4/4] Linking LUMINOUS vendor and device trees into ${AOSP_ROOT}..."
mkdir -p "${AOSP_ROOT}/vendor" "${AOSP_ROOT}/device/luminous"
rm -rf "${AOSP_ROOT}/device/luminous/generic"

link_or_copy() {
  local src="$1"
  local dst="$2"
  if [[ "${USE_COPY}" == true ]]; then
    rm -rf "${dst}"
    cp -a "${src}" "${dst}"
  else
    if [[ -d "${dst}" && ! -L "${dst}" ]]; then
      rm -rf "${dst}"
    fi
    ln -sfn "${src}" "${dst}"
  fi
}

link_or_copy "${AOSP_SRC_DIR}/vendor/luminous" "${AOSP_ROOT}/vendor/luminous"
link_or_copy "${AOSP_SRC_DIR}/device/luminous/luminous_generic" "${AOSP_ROOT}/device/luminous/luminous_generic"

echo ""
echo "Integration complete."
echo "Next:"
echo "  1) ${SCRIPT_DIR}/apply_patches.sh ${AOSP_ROOT} --check"
echo "  2) ${SCRIPT_DIR}/build_luminous.sh ${AOSP_ROOT} luminous_gsi_arm64-ap3a-userdebug systemimage"
