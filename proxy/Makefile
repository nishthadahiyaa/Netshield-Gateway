CC = gcc
CFLAGS = -Wall -Wextra -g
LIBS = -lsqlite3 -lpthread -luuid

all: proxy

proxy: main.c proxy_parse.c vault_helper.c
	$(CC) $(CFLAGS) -o proxy main.c proxy_parse.c vault_helper.c $(LIBS)

clean:
	rm -f proxy
