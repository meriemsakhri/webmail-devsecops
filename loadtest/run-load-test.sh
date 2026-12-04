#!/usr/bin/env bash
# Runs the k6 test and pushes live metrics to Prometheus.
# Usage: ./loadtest/run-load-test.sh          (load test, ~8 min)
#        ./loadtest/run-load-test.sh stress   (stress test, ~8 min)
#        ./loadtest/run-load-test.sh smoke    (1 request, checks the setup)
set -euo pipefail
cd "$(dirname "$0")"

K6_IMAGE="grafana/k6:1.1.0"
MODE="${1:-load}"
PROFILE="load"
EXTRA_ARGS=()
case "$MODE" in
  smoke)  EXTRA_ARGS=(--vus 1 --iterations 1) ;;
  stress) PROFILE="stress" ;;
  demo)   PROFILE="demo" ;;
  load)   PROFILE="load" ;;
  *) echo "Unknown mode: $MODE (use load | stress | demo | smoke)"; exit 1 ;;
esac
TESTID="webmail-${MODE}-$(date +%Y%m%d-%H%M)"

echo "Mode: ${MODE} | Test ID: ${TESTID}"
docker run --rm --user "$(id -u):$(id -g)" --network monitoring \
  -v "$PWD:/scripts:ro" \
  -e BASE_URL="http://192.168.232.129:8080" \
  -e PROFILE="${PROFILE}" \
  -e K6_PROMETHEUS_RW_SERVER_URL="http://prometheus:9090/api/v1/write" \
  -e K6_PROMETHEUS_RW_TREND_STATS="p(95),p(99),avg,max" \
  "$K6_IMAGE" run \
  -o experimental-prometheus-rw \
  --tag testid="${TESTID}" \
  "${EXTRA_ARGS[@]}" \
  /scripts/webmail-load.js
