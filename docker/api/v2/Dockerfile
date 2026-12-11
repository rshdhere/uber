FROM golang:1.25-bookworm AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -o /launchbase ./cmd/launchbase

FROM debian:bookworm-slim
WORKDIR /app
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=build /launchbase /app/launchbase
COPY static ./static
COPY templates ./templates
USER 65532:65532
ENTRYPOINT ["/app/launchbase"]
