FROM alpine:3.19

WORKDIR /app

# Install build dependencies
RUN apk update && apk add --no-cache gcc g++ make musl-dev sqlite-dev sqlite curl openssl-dev util-linux-dev

# Copy proxy logic
COPY . .

# Compile Proxy and Encryptor
RUN make && cd encryptor && make

# Ensure vault directory exists
RUN mkdir -p /vault

# Start daemon
CMD ["./proxy"]
