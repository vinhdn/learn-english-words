# Triển khai mid-term-2026.22792.me

Website ôn giữa kỳ là ứng dụng tĩnh chạy trong container Nginx riêng. Traefik hiện hữu xử lý chuyển HTTP sang HTTPS và cấp chứng chỉ Let's Encrypt.

## Build và chạy

```bash
npm ci
npm run build
docker compose -f deploy/docker-compose.yml up -d --build
```

Container, image, router và middleware đều dùng tiền tố `mid-term-2026`, nên không thay đổi website `learn.22792.me` hoặc các dịch vụ khác.

## Xác minh

```bash
curl -I http://mid-term-2026.22792.me
curl -I https://mid-term-2026.22792.me
curl -fsS https://mid-term-2026.22792.me/healthz
docker inspect mid-term-2026 --format '{{.State.Status}}/{{.State.Health.Status}}'
docker logs --since 10m edge-traefik 2>&1 | grep -iE 'mid-term-2026|acme|certificate'
```

## Cập nhật

Tải mã nguồn đã kiểm thử lên `/opt/mid-term-2026`, build lại rồi chạy:

```bash
cd /opt/mid-term-2026
npm ci
npm run build
docker compose -f deploy/docker-compose.yml up -d --build
```

## Rollback

Gắn tag cho image đang chạy trước mỗi lần cập nhật. Nếu cần quay lại, đổi `image:` trong compose về tag cũ và chạy lại `docker compose up -d`. Dữ liệu học của bé nằm trong localStorage của trình duyệt, không nằm trong container.
