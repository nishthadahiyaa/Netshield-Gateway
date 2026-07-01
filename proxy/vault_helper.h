#ifndef VAULT_HELPER_H
#define VAULT_HELPER_H

#include <sqlite3.h>

int intercept_and_vault(int server_sock, const char *filename, const char *source_url, sqlite3 *db, char *first_block, int first_block_len);

#endif
