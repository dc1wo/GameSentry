#!/bin/sh
# MinIO 桶初始化脚本：创建 gamesentry 桶
# 由 docker-compose minio-init 服务在 MinIO 就绪后执行

set -e

MC_HOST="http://minio:9000"
ALIAS="local"

echo "==> Waiting for MinIO to be ready..."
until mc alias set "$ALIAS" "$MC_HOST" "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null 2>&1; do
  sleep 1
done

echo "==> Creating bucket: gamesentry"
mc mb --ignore-existing "$ALIAS/gamesentry"

echo "==> Done. Buckets:"
mc ls "$ALIAS"
